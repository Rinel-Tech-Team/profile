import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getBlogCategories } from "@/core/actions/blog";
import { BlogCategoriesClient } from "@/components/admin/blog/categories-client";

export default async function BlogCategoriesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const categories = await getBlogCategories();

  return <BlogCategoriesClient initialCategories={categories} />;
}
