import { getHomeSettings } from "@/core/actions/home";
import type { Metadata } from "next";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";

export const metadata: Metadata = {
  title: "Services | Rinel Tech Nusantara",
  description: "Layanan teknologi, paket perancangan perangkat lunak, dan infrastruktur cloud.",
};

export default async function ServicesPublicPage() {
  const settings = await getHomeSettings("published");

  return (
    <div className="min-h-screen bg-slate-950 animate-gradient-mesh text-slate-100 font-sans relative overflow-x-hidden flex flex-col justify-between">
      {/* Background Animated Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full bg-gradient-to-br from-blue-600/25 to-cyan-500/15 blur-[130px] animate-float-slow" />
        <div className="absolute top-[25%] -right-[15%] w-[50%] h-[50%] rounded-full bg-gradient-to-bl from-emerald-500/20 to-teal-600/15 blur-[140px] animate-float-medium" />
      </div>

      {/* Unified Header */}
      <PublicHeader activePage="services" />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-24 text-center relative z-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
          Layanan & Paket Solusi TI
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-base">
          Temukan berbagai paket layanan dan solusi teknologi terintegrasi yang dirancang untuk kebutuhan bisnis Anda.
        </p>
      </main>

      {/* Unified Footer */}
      <PublicFooter settings={settings} />
    </div>
  );
}
