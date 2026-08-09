import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { HomeSettingsClient } from "@/components/admin/home/home-settings-client";
import { getProjects } from "@/core/actions/portfolio";
import { getServices } from "@/core/actions/services";
import { getClientTestimonials } from "@/core/actions/clients";
import { getHomeSettings } from "@/core/actions/home";

export const metadata = {
  title: "Home Settings | Admin Dashboard",
  description: "Manage landing page content and sections.",
};

export default async function AdminHomePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  // Fetch some data to be used for selection in the settings
  const [projects, services, testimonials, draftSettings] = await Promise.all([
    getProjects(),
    getServices(),
    getClientTestimonials(),
    getHomeSettings("draft"),
  ]);

  return (
    <HomeSettingsClient
      projects={projects}
      services={services}
      testimonials={testimonials}
      initialSettings={draftSettings}
    />
  );
}
