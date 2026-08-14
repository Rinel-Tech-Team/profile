import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPortfolioProjectBySlug,
  getRelatedPortfolioProjects,
} from "@/core/actions/portfolio";
import { getHomeSettings } from "@/core/actions/home";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";
import { PublicPortfolioDetailClient } from "@/components/landing/portfolio/public-portfolio-detail-client";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPortfolioProjectBySlug(slug);

  if (!project) {
    return {
      title: "Proyek Tidak Ditemukan | Rinel Tech Nusantara",
      description: "Proyek portofolio yang Anda cari tidak ditemukan.",
    };
  }

  const title =
    project.seo_title || `${project.project_name} | Rinel Tech Nusantara`;
  const description =
    project.seo_description ||
    project.short_description ||
    `Detail proyek portofolio "${project.project_name}" oleh Rinel Tech Nusantara.`;
  const ogImage =
    project.thumbnail_url || "/images/logo-2-remove-background.png";

  return {
    title,
    description,
    keywords: [
      project.project_name,
      ...(project.categories?.map((c) => c.name) || []),
      ...(project.technologies?.map((t) => t.name) || []),
      "Rinel Tech Nusantara",
      "Portfolio Project",
    ],
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: ogImage,
          alt: project.project_name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function PortfolioDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getPortfolioProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const categoryIds = project.categories?.map((c) => c.id) || [];
  const [settings, relatedProjects] = await Promise.all([
    getHomeSettings("published"),
    getRelatedPortfolioProjects(project.id, categoryIds, 3),
  ]);

  // JSON-LD Structured Data for CreativeWork / Portfolio
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.project_name,
    description: project.short_description || "",
    image: project.thumbnail_url ? [project.thumbnail_url] : [],
    creator: {
      "@type": "Organization",
      name: "Rinel Tech Nusantara",
      logo: {
        "@type": "ImageObject",
        url: "https://rineltech.com/images/logo-2-remove-background.png",
      },
    },
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans relative overflow-x-hidden flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* JSON-LD Structured Data Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <PublicHeader activePage="portfolio" />

      {/* Main Detail Content */}
      <main className="relative z-10 pt-24 pb-16 flex-1 bg-white">
        <PublicPortfolioDetailClient
          project={project}
          relatedProjects={relatedProjects}
        />
      </main>

      {/* Footer */}
      <PublicFooter settings={settings} />
    </div>
  );
}
