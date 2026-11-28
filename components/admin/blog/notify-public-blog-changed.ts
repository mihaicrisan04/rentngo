import { toast } from "sonner";
import { refreshPublicBlogPosts } from "@/app/admin/blogs/actions";

export async function notifyPublicBlogChanged(): Promise<void> {
  try {
    await refreshPublicBlogPosts();
  } catch (error) {
    console.error("Error refreshing public blog pages:", error);
    toast.warning("Saved, but the public blog may take up to a day to update");
  }
}
