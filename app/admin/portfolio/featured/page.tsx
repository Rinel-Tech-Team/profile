// ─── Presentation Layer: Featured Projects Page ───
// Halaman daftar project yang ditandai featured

import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getFeaturedProjects, getCategories } from "@/core/actions/portfolio";
import { FeaturedClient } from "@/components/admin/portfolio/featured-client";
import { getClients } from "@/core/actions/clients";

export default async function PortfolioFeaturedPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [featuredProjects, categories, clients] = await Promise.all([
    getFeaturedProjects(),
    getCategories(),
    getClients(),
  ]);

  return (
    <FeaturedClient
      initialProjects={featuredProjects}
      categories={categories}
      clients={clients}
    />
  );
}
