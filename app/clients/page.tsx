import React from "react";
import type { Metadata } from "next";
import { getHomeSettings } from "@/core/actions/home";
import {
  getPublicClients,
  getClientIndustries,
  getPublicClientTestimonials,
} from "@/core/actions/clients";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";
import { PublicClientsClient } from "@/components/landing/clients/public-clients-client";

export const metadata: Metadata = {
  title: "Klien & Mitra Kerja Strategis | Rinel Tech Nusantara",
  description:
    "Daftar mitra perusahaan, instansi, dan enterprise yang mempercayai solusi pengembangan perangkat lunak Rinel Tech Nusantara.",
  keywords: [
    "Klien Rinel Tech",
    "Mitra Kerja Rinel Tech Nusantara",
    "Testimoni Klien Software House",
    "Enterprise Partners Indonesia",
    "Transformasi Digital Mitra",
  ],
  openGraph: {
    title: "Klien & Mitra Kerja Strategis | Rinel Tech Nusantara",
    description:
      "Daftar mitra perusahaan dan testimoni autentik yang tumbuh bersama solusi digital Rinel Tech Nusantara.",
    type: "website",
    siteName: "Rinel Tech Nusantara",
  },
  twitter: {
    card: "summary_large_image",
    title: "Klien & Mitra Kerja Strategis | Rinel Tech Nusantara",
    description:
      "Daftar mitra perusahaan dan testimoni autentik yang tumbuh bersama solusi digital Rinel Tech Nusantara.",
  },
};

export default async function ClientsPublicPage() {
  const [settings, clients, industries, testimonials] = await Promise.all([
    getHomeSettings("published"),
    getPublicClients(),
    getClientIndustries(),
    getPublicClientTestimonials(),
  ]);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans relative overflow-x-hidden flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* Unified Public Header */}
      <PublicHeader activePage="clients" />

      {/* Main Content */}
      <main className="relative z-10 pt-24 pb-16 flex-1 bg-white">
        <PublicClientsClient
          clients={clients}
          industries={industries}
          testimonials={testimonials}
        />
      </main>

      {/* Unified Public Footer */}
      <PublicFooter settings={settings} />
    </div>
  );
}
