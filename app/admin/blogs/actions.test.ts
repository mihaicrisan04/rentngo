import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.fn();
const updateTag = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({ auth }));
vi.mock("next/cache", () => ({ updateTag }));

const { refreshPublicBlogPosts } = await import("./actions");

describe("refreshPublicBlogPosts", () => {
  beforeEach(() => {
    auth.mockReset();
    updateTag.mockReset();
  });

  it("expires the public blog post cache for admins", async () => {
    auth.mockResolvedValue({ sessionClaims: { metadata: { role: "admin" } } });

    await refreshPublicBlogPosts();

    expect(updateTag).toHaveBeenCalledWith("blog-posts");
  });

  it.each([
    ["signed-out visitors", { sessionClaims: null }],
    ["non-admin users", { sessionClaims: { metadata: { role: "user" } } }],
  ])("rejects %s", async (_label, session) => {
    auth.mockResolvedValue(session);

    await expect(refreshPublicBlogPosts()).rejects.toThrow("Not authorized");
    expect(updateTag).not.toHaveBeenCalled();
  });
});
