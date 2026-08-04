// ─── Presentation Layer: All Projects Page ───
// Halaman daftar semua project portfolio

import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import {
  getProjects,
  getCategories,
  getTechnologies,
} from "@/core/actions/portfolio";
import { ProjectsClient } from "@/components/admin/portfolio/projects-client";

export default async function PortfolioAllProjectsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [projects, categories, technologies] = await Promise.all([
    getProjects(),
    getCategories(),
    getTechnologies(),
  ]);

  return (
    <ProjectsClient
      initialProjects={projects}
      categories={categories}
      technologies={technologies}
    />
  );
}
