// ─── Presentation Layer: Technologies Page ───
// Halaman manajemen teknologi portfolio

import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getTechnologies } from "@/core/actions/portfolio";
import { TechnologiesClient } from "@/components/admin/portfolio/technologies-client";

export default async function PortfolioTechnologiesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const technologies = await getTechnologies();

  return <TechnologiesClient initialTechnologies={technologies} />;
}
