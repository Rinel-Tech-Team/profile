import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getBlogTags } from "@/core/actions/blog";
import { BlogTagsClient } from "@/components/admin/blog/tags-client";

export default async function BlogTagsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const tags = await getBlogTags();

  return <BlogTagsClient initialTags={tags} />;
}
