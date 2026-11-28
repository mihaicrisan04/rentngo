"use server";

import { auth } from "@clerk/nextjs/server";
import { updateTag } from "next/cache";
import { BLOG_POSTS_CACHE_TAG } from "@/lib/cache-tags";

export async function refreshPublicBlogPosts(): Promise<void> {
  const { sessionClaims } = await auth();
  if (sessionClaims?.metadata?.role !== "admin") {
    throw new Error("Not authorized");
  }
  updateTag(BLOG_POSTS_CACHE_TAG);
}
