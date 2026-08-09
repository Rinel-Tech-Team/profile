import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";
import { getHomeSettings } from "@/core/actions/home";
import { getProjects } from "@/core/actions/portfolio";
import { getPublicServicePackages } from "@/core/actions/services";
import { getPublicClientTestimonials } from "@/core/actions/clients";
import { PreviewHomePageClient } from "@/components/admin/home/preview-client";

export default async function PreviewHomePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [draftSettings, projects, packages, testimonials] = await Promise.all([
    getHomeSettings("draft"),
    getProjects(),
    getPublicServicePackages(),
    getPublicClientTestimonials(),
  ]);

  return (
    <PreviewHomePageClient 
      initialSettings={draftSettings}
      projects={projects}
      packages={packages}
      testimonials={testimonials}
    />
  );
}
