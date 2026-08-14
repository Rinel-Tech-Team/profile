import React from "react";
import type { Metadata } from "next";
import { getHomeSettings } from "@/core/actions/home";
import {
  getPublicProjects,
  getCategories,
  getTechnologies,
} from "@/core/actions/portfolio";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";
import { PublicPortfolioClient } from "@/components/landing/portfolio/public-portfolio-client";

export const metadata: Metadata = {
  title: "Portofolio Proyek & Studi Kasus | Rinel Tech Nusantara",
  description:
    "Jelajahi portofolio proyek pengembangan web, sistem informasi enterprise, integrasi cloud, dan solusi transformasi digital dari Rinel Tech Nusantara.",
  keywords: [
    "Portofolio Rinel Tech",
    "Studi Kasus Software Engineering",
    "Web App Showcase",
    "Transformasi Digital Indonesia",
    "Proyek IT Consultan",
    "Rinel Tech Nusantara",
  ],
  openGraph: {
    title: "Portofolio Proyek & Studi Kasus | Rinel Tech Nusantara",
    description:
      "Showcase proyek perangkat lunak dan transformasi digital unggulan dari tim Rinel Tech Nusantara.",
    type: "website",
    siteName: "Rinel Tech Nusantara",
  },
  twitter: {
    card: "summary_large_image",
    title: "Portofolio Proyek & Studi Kasus | Rinel Tech Nusantara",
    description:
      "Showcase proyek perangkat lunak dan transformasi digital unggulan dari tim Rinel Tech Nusantara.",
  },
};

export default async function PortfolioPublicPage() {
  const [settings, projects, categories, technologies] = await Promise.all([
    getHomeSettings("published"),
    getPublicProjects(),
    getCategories(),
    getTechnologies(),
  ]);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans relative overflow-x-hidden flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* Header */}
      <PublicHeader activePage="portfolio" />

      {/* Main Portfolio Content */}
      <main className="relative z-10 pt-24 pb-16 flex-1 bg-white">
        <PublicPortfolioClient
          projects={projects}
          categories={categories}
          technologies={technologies}
        />
      </main>

      {/* Footer */}
      <PublicFooter settings={settings} />
    </div>
  );
}
