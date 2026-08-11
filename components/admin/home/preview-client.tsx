"use client";

import { useHomeSettingsStore } from "@/stores/home-settings-store";
import { useEffect } from "react";
import type { HomeSettings } from "@/core/types/home";
import type { PortfolioProjectWithRelations } from "@/core/types/portfolio";
import type { ServicePackageWithRelations } from "@/core/types/services";
import type { ClientTestimonialWithRelations } from "@/core/types/clients";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { HomeLandingView } from "@/components/landing/home-landing-view";

type PreviewHomePageClientProps = {
  initialSettings: HomeSettings;
  projects: PortfolioProjectWithRelations[];
  packages: ServicePackageWithRelations[];
  testimonials: ClientTestimonialWithRelations[];
};

export function PreviewHomePageClient({
  initialSettings,
  projects,
  packages,
  testimonials
}: PreviewHomePageClientProps) {
  const { settings, isHydrated, setSettings } = useHomeSettingsStore();

  useEffect(() => {
    if (!isHydrated) {
      setSettings(initialSettings);
    }
  }, [isHydrated, initialSettings, setSettings]);

  const activeSettings = (isHydrated && settings) ? settings : initialSettings;

  if (!activeSettings) return null;

  return (
    <div className="flex h-[calc(100vh-120px)] flex-col bg-gray-50 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
      {/* Top Admin Bar */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/home"
            className="flex items-center justify-center rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Live Preview</h1>
            <p className="text-xs text-brand-600 font-medium">Viewing DRAFT settings (Real-time)</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
          >
            <ExternalLink size={16} />
            View Live Site
          </Link>
        </div>
      </div>

      {/* Preview Frame */}
      <div className="relative flex-1 overflow-y-auto p-0 bg-white custom-scrollbar isolate transform-gpu">
        <HomeLandingView
          settings={activeSettings}
          projects={projects}
          packages={packages}
          testimonials={testimonials}
          isPreview={true}
        />
      </div>
    </div>
  );
}
