"use client";

import { useEffect, useState } from "react";
import { useHomeSettingsStore } from "@/stores/home-settings-store";
import { saveHomeSettingsDraft } from "@/core/actions/home";
import { toast } from "sonner";
import { Save, ArrowLeft, Building2 } from "lucide-react";
import Link from "next/link";
import type { AboutSettings, HomeSettings } from "@/core/types/home";

export function AboutSettingsClient({ initialSettings }: { initialSettings: HomeSettings }) {
  const { settings, isHydrated, setSettings, updateSection } = useHomeSettingsStore();
  const [isSaving, setIsSaving] = useState(false);
  const [localAbout, setLocalAbout] = useState<AboutSettings>(initialSettings.about);

  useEffect(() => {
    if (!isHydrated) {
      setSettings(initialSettings);
    } else if (settings) {
      setLocalAbout(settings.about);
    }
  }, [isHydrated, initialSettings, setSettings, settings?.about]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLocalAbout(prev => ({ ...prev, [name]: name.includes("count") || name.includes("years") ? Number(value) : value }));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);

    // 1. Update Zustand
    updateSection("about", localAbout as unknown as Record<string, unknown>);

    // 2. Save to DB (draft)
    const newSettings = { ...settings, about: localAbout };
    const { error } = await saveHomeSettingsDraft(newSettings);

    setIsSaving(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success("About settings saved to draft!");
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
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">About Section</h1>
            <p className="text-sm text-gray-500 mt-1">Configure company profile information.</p>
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
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
            <Building2 size={20} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">About Content</h2>
        </div>

        <div className="p-6 space-y-5 max-w-2xl">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Description</label>
            <textarea
              name="description"
              rows={4}
              value={localAbout.description || ""}
              onChange={handleChange}
              className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vision</label>
              <textarea
                name="vision"
                rows={3}
                value={localAbout.vision || ""}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mission</label>
              <textarea
                name="mission"
                rows={3}
                value={localAbout.mission || ""}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Projects Count</label>
              <input
                name="project_count"
                type="number"
                value={localAbout.project_count ?? 0}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Clients Count</label>
              <input
                name="client_count"
                type="number"
                value={localAbout.client_count ?? 0}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Years Experience</label>
              <input
                name="experience_years"
                type="number"
                value={localAbout.experience_years ?? 0}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
            <select
              name="status"
              value={localAbout.status || "visible"}
              onChange={handleChange}
              className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
            >
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
            <input
              name="image_url"
              value={localAbout.image_url || ""}
              onChange={handleChange}
              placeholder="e.g. /images/about-img.jpg"
              className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500"
            />
            <p className="text-xs text-gray-500 mt-1">Masukkan URL gambar (misal: /images/gambar.jpg atau URL external)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
