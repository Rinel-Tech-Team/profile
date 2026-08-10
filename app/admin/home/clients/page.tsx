import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getHomeSettings } from "@/core/actions/home";
import { ClientSettingsClient } from "@/components/admin/home/client-settings-client";

export default async function ClientSectionPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const draftSettings = await getHomeSettings("draft");

  return <ClientSettingsClient initialSettings={draftSettings} />;
}
