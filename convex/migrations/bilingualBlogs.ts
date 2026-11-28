import { internalMutation } from "../_generated/server";

/**
 * Migration to convert single-language blog fields to bilingual (RO + EN).
 * Copies existing title/description/content/readingTime to both _ro and _en variants.
 *
 * Usage: npx convex run migrations/bilingualBlogs
 */
export default internalMutation({
  args: {},
  handler: async (ctx) => {
    const blogs = await ctx.db.query("blogs").collect();
    let updated = 0;

    for (const blog of blogs) {
      // Skip if already migrated
      if (blog.title_ro !== undefined) continue;

      await ctx.db.patch(blog._id, {
        title_ro: blog.title ?? "",
        title_en: blog.title ?? "",
        description_ro: blog.description ?? "",
        description_en: blog.description ?? "",
        content_ro: blog.content ?? "",
        content_en: blog.content ?? "",
        readingTime_ro: blog.readingTime,
        readingTime_en: blog.readingTime,
        // Clear old fields
        title: undefined,
        description: undefined,
        content: undefined,
        readingTime: undefined,
      });
      updated++;
    }

    return { updated, total: blogs.length };
  },
});
