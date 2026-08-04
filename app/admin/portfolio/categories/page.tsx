// ─── Presentation Layer: Categories Page ───
// Halaman manajemen kategori portfolio

import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getCategories } from "@/core/actions/portfolio";
import { CategoriesClient } from "@/components/admin/portfolio/categories-client";

export default async function PortfolioCategoriesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const categories = await getCategories();

  return <CategoriesClient initialCategories={categories} />;
}
