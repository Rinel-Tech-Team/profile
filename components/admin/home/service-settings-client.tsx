"use client";

import { useEffect, useState } from "react";
import { useHomeSettingsStore } from "@/stores/home-settings-store";
import { saveHomeSettingsDraft } from "@/core/actions/home";
import { toast } from "sonner";
import { Save, ArrowLeft, Layers } from "lucide-react";
import Link from "next/link";
import type { FeaturedServicesSettings, HomeSettings } from "@/core/types/home";

export function ServiceSettingsClient({ initialSettings }: { initialSettings: HomeSettings }) {
  const { settings, isHydrated, setSettings, updateSection } = useHomeSettingsStore();
  const [isSaving, setIsSaving] = useState(false);
  const [localServices, setLocalServices] = useState<FeaturedServicesSettings>(initialSettings.services);

  useEffect(() => {
    if (!isHydrated) {
      setSettings(initialSettings);
    } else if (settings) {
      setLocalServices(settings.services);
    }
  }, [isHydrated, initialSettings, setSettings, settings?.services]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLocalServices((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);

    updateSection("services", localServices as unknown as Record<string, unknown>);

    const newSettings = { ...settings, services: localServices };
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
      toast.success("Pengaturan section Services / Layanan berhasil disimpan ke draft!");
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
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Services Section Settings</h1>
            <p className="text-sm text-gray-500 mt-1">Kelola judul, deskripsi, dan visibilitas section Services & Paket Layanan di landing page.</p>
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
          Simpan Draft
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50/50 p-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
            <Layers size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Konten Section Services</h2>
            <p className="text-xs text-gray-500">Kustomisasi judul utama (Title) dan sub-judul (Subtitle / Description) section paket solusi teknologi.</p>
          </div>
        </div>

        <div className="p-6 space-y-5 max-w-2xl">
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1">Judul Section (Title)</label>
            <input
              name="section_title"
              value={localServices.section_title || ""}
              onChange={handleChange}
              placeholder="Contoh: Paket Solusi Teknologi"
              className="w-full rounded-lg border-gray-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-800 font-medium"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1">Deskripsi / Subtitle Section</label>
            <textarea
              name="section_description"
              rows={3}
              value={localServices.section_description || ""}
              onChange={handleChange}
              placeholder="Contoh: Layanan terstruktur yang dapat disesuaikan dengan skala dan target kebutuhan bisnis Anda..."
              className="w-full rounded-lg border-gray-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1">Status Visibilitas</label>
            <select
              name="status"
              value={localServices.status || "visible"}
              onChange={handleChange}
              className="w-full rounded-lg border-gray-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-800"
            >
              <option value="visible">Tampilkan (Visible)</option>
              <option value="hidden">Sembunyikan (Hidden)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
