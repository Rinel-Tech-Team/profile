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
import { getClients } from "@/core/actions/clients";

export default async function PortfolioAllProjectsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [projects, categories, technologies, clients] = await Promise.all([
    getProjects(),
    getCategories(),
    getTechnologies(),
    getClients(),
  ]);

  return (
    <ProjectsClient
      initialProjects={projects}
      categories={categories}
      technologies={technologies}
      clients={clients}
    />
  );
}
