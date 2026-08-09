import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getHomeSettings } from "@/core/actions/home";
import { ContactSettingsClient } from "@/components/admin/home/contact-settings-client";

export default async function ContactSectionPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const draftSettings = await getHomeSettings("draft");

  return <ContactSettingsClient initialSettings={draftSettings} />;
}
