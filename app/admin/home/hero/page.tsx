import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getHomeSettings } from "@/core/actions/home";
import { HeroSettingsClient } from "@/components/admin/home/hero-settings-client";

export default async function HeroSectionPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const draftSettings = await getHomeSettings("draft");

  return <HeroSettingsClient initialSettings={draftSettings} />;
}
