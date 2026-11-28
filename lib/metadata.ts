import { Metadata } from "next";
import { COMPANY } from "@/lib/company";

const SITE_NAME = "Rent'n Go Cluj-Napoca";
const DEFAULT_OG_IMAGE = {
  url: COMPANY.logoUrl,
  width: 1200,
  height: 630,
  alt: "Rent'n Go Cluj-Napoca",
};

interface LocalizedText {
  ro: string;
  en: string;
}

interface MetadataInput {
  locale: string;
  path: string | LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  keywords?: LocalizedText;
  image?: { url: string; width?: number; height?: number; alt?: string };
  type?: "website" | "article";
  noIndex?: boolean;
  article?: {
    publishedTime?: string;
    authors?: string[];
    tags?: string[];
  };
}

function localized(text: LocalizedText, locale: string): string {
  return locale === "ro" ? text.ro : text.en;
}

export function buildMetadata({
  locale,
  path,
  title,
  description,
  keywords,
  image,
  type = "website",
  noIndex = false,
  article,
}: MetadataInput): Metadata {
  const t = localized(title, locale);
  const d = localized(description, locale);
  const currentPath = typeof path === "string" ? path : localized(path, locale);
  const roPath = typeof path === "string" ? path : path.ro;
  const enPath = typeof path === "string" ? path : path.en;
  const url = `${COMPANY.baseUrl}/${locale}${currentPath}`;
  const ogImage = image ?? DEFAULT_OG_IMAGE;

  return {
    title: t,
    description: d,
    ...(keywords && {
      keywords: localized(keywords, locale)
        .split(",")
        .map((k) => k.trim()),
    }),
    ...(noIndex && { robots: { index: false, follow: false } }),
    alternates: {
      canonical: url,
      languages: {
        "ro-RO": `${COMPANY.baseUrl}/ro${roPath}`,
        "en-US": `${COMPANY.baseUrl}/en${enPath}`,
        "x-default": `${COMPANY.baseUrl}/ro${roPath}`,
      },
    },
    openGraph: {
      title: t,
      description: d,
      type,
      url,
      siteName: SITE_NAME,
      locale: locale === "ro" ? "ro_RO" : "en_US",
      images: [ogImage],
      ...article,
    },
    twitter: {
      card: "summary_large_image",
      title: t,
      description: d,
      images: [typeof ogImage.url === "string" ? ogImage.url : ogImage],
    },
  };
}

/** Booking steps and other per-visitor pages that must stay out of search. */
export const NO_INDEX_METADATA: Metadata = {
  robots: { index: false, follow: false },
  // Drop the canonical inherited from the parent page: noindex plus a
  // canonical pointing elsewhere sends Google two conflicting signals
  alternates: {},
};

/**
 * Safely serialize JSON-LD with XSS protection.
 * Use this for all dangerouslySetInnerHTML JSON-LD scripts.
 */
export function jsonLdScriptContent(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}
