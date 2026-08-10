import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getHomeSettings } from "@/core/actions/home";
import { PortfolioSettingsClient } from "@/components/admin/home/portfolio-settings-client";

export default async function PortfolioSectionPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const draftSettings = await getHomeSettings("draft");

  return <PortfolioSettingsClient initialSettings={draftSettings} />;
}
