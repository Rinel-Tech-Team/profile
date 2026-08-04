import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getBlogPosts, getBlogCategories, getBlogTags } from "@/core/actions/blog";
import { BlogPostsClient } from "@/components/admin/blog/posts-client";

export default async function BlogPostsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [posts, categories, tags] = await Promise.all([
    getBlogPosts(),
    getBlogCategories(),
    getBlogTags(),
  ]);

  return <BlogPostsClient initialPosts={posts} categories={categories} tags={tags} title="All Posts" />;
}
