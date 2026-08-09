import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getHomeSettings } from "@/core/actions/home";
import { AboutSettingsClient } from "@/components/admin/home/about-settings-client";

export default async function AboutSectionPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const draftSettings = await getHomeSettings("draft");

  return <AboutSettingsClient initialSettings={draftSettings} />;
}
