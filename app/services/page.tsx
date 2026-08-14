import React from "react";
import type { Metadata } from "next";
import { getHomeSettings } from "@/core/actions/home";
import {
  getPublicServicePackages,
  getServices,
  getServiceCategories,
  getServiceFaqs,
} from "@/core/actions/services";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";
import { PublicServicesClient } from "@/components/landing/services/public-services-client";

export const metadata: Metadata = {
  title: "Layanan & Paket Solusi TI | Rinel Tech Nusantara",
  description:
    "Layanan rekayasa perangkat lunak enterprise, paket pengadaan software house, dan pengembangan sistem aplikasi.",
  keywords: [
    "Software House Indonesia",
    "Jasa Pembuatan Web App",
    "Paket Jasa Pembuatan Aplikasi",
    "Custom Software Engineering",
    "Rinel Tech Nusantara",
  ],
  openGraph: {
    title: "Layanan & Paket Solusi TI | Rinel Tech Nusantara",
    description:
      "Layanan rekayasa perangkat lunak enterprise dan paket solusi sistem informasi terintegrasi.",
    type: "website",
    siteName: "Rinel Tech Nusantara",
  },
  twitter: {
    card: "summary_large_image",
    title: "Layanan & Paket Solusi TI | Rinel Tech Nusantara",
    description:
      "Layanan rekayasa perangkat lunak enterprise dan paket solusi sistem informasi terintegrasi.",
  },
};

export default async function ServicesPublicPage() {
  const [settings, packages, services, categories, faqs] = await Promise.all([
    getHomeSettings("published"),
    getPublicServicePackages(),
    getServices(),
    getServiceCategories(),
    getServiceFaqs(),
  ]);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans relative overflow-x-hidden flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* Unified Header */}
      <PublicHeader activePage="services" />

      {/* Main Content */}
      <main className="relative z-10 pt-24 pb-16 flex-1 bg-white">
        <PublicServicesClient
          packages={packages}
          services={services}
          categories={categories}
          faqs={faqs}
        />
      </main>

      {/* Unified Footer */}
      <PublicFooter settings={settings} />
    </div>
  );
}
