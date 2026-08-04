// ─── Presentation Layer: All Projects Page ───
// Halaman daftar semua project portfolio

import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getProjects } from "@/core/actions/portfolio";
import { getCategories } from "@/core/actions/portfolio";
import { ProjectsClient } from "@/components/admin/portfolio/projects-client";

export default async function PortfolioAllProjectsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [projects, categories] = await Promise.all([
    getProjects(),
    getCategories(),
  ]);

  return (
    <ProjectsClient
      initialProjects={projects}
      categories={categories}
    />
  );
}
