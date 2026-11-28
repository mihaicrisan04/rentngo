import { describe, expect, it, vi } from "vitest";
import type { QueryCtx } from "./_generated/server";
import { findPublishedBlogBySlug } from "./blogs";

function contextWithBlog(blog: { status: "draft" | "published" } | null) {
  const first = vi.fn().mockResolvedValue(blog);
  const query = vi.fn(() => ({ withIndex: vi.fn(() => ({ first })) }));
  return { db: { query } } as unknown as QueryCtx;
}

describe("findPublishedBlogBySlug", () => {
  it("returns a published post", async () => {
    const blog = { _id: "blog-id", status: "published" as const };

    await expect(
      findPublishedBlogBySlug(contextWithBlog(blog), "slug", "ro"),
    ).resolves.toBe(blog);
  });

  it("hides a draft from public reads", async () => {
    await expect(
      findPublishedBlogBySlug(
        contextWithBlog({ status: "draft" }),
        "slug",
        "en",
      ),
    ).resolves.toBeNull();
  });

  it("returns null for an unknown slug", async () => {
    await expect(
      findPublishedBlogBySlug(contextWithBlog(null), "missing", "ro"),
    ).resolves.toBeNull();
  });
});
