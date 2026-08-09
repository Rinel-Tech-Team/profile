import { getHomeSettings } from "@/core/actions/home";
import { getProjects } from "@/core/actions/portfolio";
import { getPublicServicePackages } from "@/core/actions/services";
import { getPublicClientTestimonials } from "@/core/actions/clients";
import { HomeLandingView } from "@/components/landing/home-landing-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PT. Rinel Tech Nusantara | Solusi Teknologi Terintegrasi",
  description: "Mendorong inovasi bisnis melalui pengembangan perangkat lunak, infrastruktur TI yang handal, dan transformasi digital menyeluruh.",
};

export default async function HomePage() {
  const [publishedSettings, projects, packages, testimonials] = await Promise.all([
    getHomeSettings("published"),
    getProjects(),
    getPublicServicePackages(),
    getPublicClientTestimonials(),
  ]);

  return (
    <main className="min-h-screen">
      <HomeLandingView
        settings={publishedSettings}
        projects={projects}
        packages={packages}
        testimonials={testimonials}
        isPreview={false}
      />
    </main>
  );
}
