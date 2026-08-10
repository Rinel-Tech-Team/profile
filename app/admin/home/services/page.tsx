import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getHomeSettings } from "@/core/actions/home";
import { ServiceSettingsClient } from "@/components/admin/home/service-settings-client";

export default async function ServiceSectionPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const draftSettings = await getHomeSettings("draft");

  return <ServiceSettingsClient initialSettings={draftSettings} />;
}
