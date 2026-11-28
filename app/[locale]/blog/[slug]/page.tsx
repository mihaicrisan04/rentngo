import { Metadata } from "next";
import { fetchStaticQuery } from "@/lib/convex-static";
import { api } from "@/convex/_generated/api";
import { BlogDetailClient } from "@/components/features/blog/blog-detail-client";
import { BlogContentServer } from "@/components/features/blog/blog-content-server";
import {
  BlogStructuredData,
  BreadcrumbStructuredData,
} from "@/components/features/blog/blog-structured-data";
import { notFound } from "next/navigation";
import { buildMetadata, NO_INDEX_METADATA } from "@/lib/metadata";
import { cacheLife, cacheTag } from "next/cache";
import { BLOG_POSTS_CACHE_TAG } from "@/lib/cache-tags";
import { isLocale } from "@/i18n";

interface BlogDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  "use cache";
  cacheLife("days");
  cacheTag(BLOG_POSTS_CACHE_TAG);
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const blog = await fetchStaticQuery(api.blogs.getBySlug, {
    slug,
    locale,
  });

  if (!blog) {
    return {
      ...NO_INDEX_METADATA,
      title: "Blog Post Not Found",
    };
  }

  const coverImageUrl = blog.coverImage
    ? await fetchStaticQuery(api.blogs.getImageUrl, {
        imageId: blog.coverImage,
      })
    : null;

  const roSlug = locale === "ro" ? blog.slug : blog.alternateSlug;
  const enSlug = locale === "en" ? blog.slug : blog.alternateSlug;

  return buildMetadata({
    locale,
    path: { ro: `/blog/${roSlug}`, en: `/blog/${enSlug}` },
    title: { ro: blog.title, en: blog.title },
    description: { ro: blog.description, en: blog.description },
    type: "article",
    ...(blog.tags && {
      keywords: { ro: blog.tags.join(", "), en: blog.tags.join(", ") },
    }),
    ...(coverImageUrl && {
      image: { url: coverImageUrl, width: 1200, height: 630, alt: blog.title },
    }),
    article: {
      publishedTime: blog.publishedAt
        ? new Date(blog.publishedAt).toISOString()
        : undefined,
      authors: [blog.author],
      tags: blog.tags,
    },
  });
}

export async function generateStaticParams() {
  const blogs = await fetchStaticQuery(api.blogs.getPublishedSlugs, {});
  return [
    ...blogs.map((blog) => ({ locale: "ro", slug: blog.slugRo })),
    ...blogs.map((blog) => ({ locale: "en", slug: blog.slugEn })),
  ];
}

// Cached per slug+locale. The body is server-rendered so it cannot follow a
// live subscription; admin saves expire BLOG_POSTS_CACHE_TAG instead.
export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  "use cache";
  cacheLife("days");
  cacheTag(BLOG_POSTS_CACHE_TAG);
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const blog = await fetchStaticQuery(api.blogs.getBySlug, {
    slug,
    locale,
  });

  if (!blog) {
    notFound();
  }

  const coverImageUrl = blog.coverImage
    ? await fetchStaticQuery(api.blogs.getImageUrl, {
        imageId: blog.coverImage,
      })
    : null;

  return (
    <>
      <BlogStructuredData
        blog={blog}
        locale={locale}
        slug={slug}
        coverImageUrl={coverImageUrl}
      />
      <BreadcrumbStructuredData blog={blog} locale={locale} slug={slug} />
      <BlogDetailClient
        blog={blog}
        coverImageUrl={coverImageUrl}
        locale={locale}
        slug={slug}
      >
        <BlogContentServer content={blog.content} />
      </BlogDetailClient>
    </>
  );
}
