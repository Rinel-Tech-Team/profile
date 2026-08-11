"use client";

import { useEffect, useState } from "react";
import { useHomeSettingsStore } from "@/stores/home-settings-store";
import { saveHomeSettingsDraft } from "@/core/actions/home";
import { toast } from "sonner";
import { Save, ArrowLeft, LayoutTemplate } from "lucide-react";
import Link from "next/link";
import type { HeroSettings, HomeSettings } from "@/core/types/home";

export function HeroSettingsClient({ initialSettings }: { initialSettings: HomeSettings }) {
  const { settings, isHydrated, setSettings, updateSection } = useHomeSettingsStore();
  const [isSaving, setIsSaving] = useState(false);
  const [localHero, setLocalHero] = useState<HeroSettings>(initialSettings.hero);

  useEffect(() => {
    if (!isHydrated) {
      setSettings(initialSettings);
    } else if (settings) {
      setLocalHero(settings.hero);
    }
  }, [isHydrated, initialSettings, setSettings, settings?.hero]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLocalHero(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);

    // 1. Update Zustand
    updateSection("hero", localHero as unknown as Record<string, unknown>);

    // 2. Save to DB (draft)
    const newSettings = { ...settings, hero: localHero };
    const { error } = await saveHomeSettingsDraft({
      hero: newSettings.hero,
      about: newSettings.about,
      services: newSettings.services,
      portfolio: newSettings.portfolio,
      testimonials: newSettings.testimonials,
      contact: newSettings.contact,
      section_order: newSettings.section_order,
    });

    setIsSaving(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success("Hero settings saved to draft!");
    }
  };

  if (!isHydrated) return null;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/home" className="p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Hero Section</h1>
            <p className="text-sm text-gray-500 mt-1">Configure the main headline and CTA.</p>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-700 disabled:opacity-50 transition-all"
        >
          {isSaving ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          ) : (
            <Save size={16} />
          )}
          Save to Draft
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50/50 p-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
            <LayoutTemplate size={20} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Hero Content</h2>
        </div>

        <div className="p-6 space-y-5 max-w-2xl">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Headline Utama</label>
            <input
              name="headline"
              value={localHero.headline || ""}
              onChange={handleChange}
              className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subheadline</label>
            <textarea
              name="subheadline"
              rows={3}
              value={localHero.subheadline || ""}
              onChange={handleChange}
              className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CTA Text</label>
              <input
                name="cta_text"
                value={localHero.cta_text || ""}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CTA Link</label>
              <input
                name="cta_link"
                value={localHero.cta_link || ""}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
            <select
              name="status"
              value={localHero.status || "visible"}
              onChange={handleChange}
              className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
            >
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image / Background URL</label>
            <input
              name="background_url"
              value={localHero.background_url || ""}
              onChange={handleChange}
              placeholder="e.g. /images/hero-bg.jpg"
              className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
            />
            <p className="text-xs text-gray-500 mt-1">Masukkan URL gambar (misal: /images/gambar.jpg atau URL external)</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Video / GIF Background URL</label>
            <input
              name="background_video_url"
              value={localHero.background_video_url || ""}
              onChange={handleChange}
              placeholder="e.g. /video/bg-mesh.mp4 or /images/mesh.gif"
              className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
            />
            <p className="text-xs text-gray-500 mt-1">Masukkan URL video (MP4) atau animasi GIF untuk background Hero Section.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
