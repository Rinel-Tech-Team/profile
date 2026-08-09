"use client";

import { useEffect, useState } from "react";
import { useHomeSettingsStore } from "@/stores/home-settings-store";
import { saveHomeSettingsDraft } from "@/core/actions/home";
import { toast } from "sonner";
import { Save, ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import type { ContactSettings, HomeSettings } from "@/core/types/home";

export function ContactSettingsClient({ initialSettings }: { initialSettings: HomeSettings }) {
  const { settings, isHydrated, setSettings, updateSection } = useHomeSettingsStore();
  const [isSaving, setIsSaving] = useState(false);
  const [localContact, setLocalContact] = useState<ContactSettings>(initialSettings.contact);

  useEffect(() => {
    if (!isHydrated) {
      setSettings(initialSettings);
    } else if (settings) {
      setLocalContact(settings.contact);
    }
  }, [isHydrated, initialSettings, setSettings, settings?.contact]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setLocalContact(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);

    updateSection("contact", localContact as unknown as Record<string, unknown>);

    const newSettings = { ...settings, contact: localContact };
    const { error } = await saveHomeSettingsDraft(newSettings);

    setIsSaving(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success("Contact settings saved to draft!");
    }
  };

  if (!isHydrated) return null;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/home" className="p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Contact CTA Section</h1>
            <p className="text-sm text-gray-500 mt-1">Configure contact info for the Home Page CTA.</p>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-700 disabled:opacity-50 transition-all"
        >
          {isSaving ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" /> : <Save size={16} />}
          Save to Draft
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50/50 p-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 text-red-600">
            <Send size={20} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Contact Content</h2>
        </div>

        <div className="p-6 space-y-5 max-w-2xl">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label>
            <input name="section_title" value={localContact.section_title || ""} onChange={handleChange} className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500" placeholder="e.g. Mari Berkolaborasi" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Section Subtitle / Description</label>
            <textarea name="section_subtitle" rows={3} value={localContact.section_subtitle || ""} onChange={handleChange} className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500 resize-none" placeholder="e.g. Hubungi tim kami untuk mendiskusikan kebutuhan..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label>
              <input name="whatsapp_number" value={localContact.whatsapp_number || ""} onChange={handleChange} className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500" placeholder="62812..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" name="email" value={localContact.email || ""} onChange={handleChange} className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn URL</label>
              <input name="linkedin_url" value={localContact.linkedin_url || ""} onChange={handleChange} className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Instagram URL</label>
              <input name="instagram_url" value={localContact.instagram_url || ""} onChange={handleChange} className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500" />
            </div>
            {/* <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
              <input name="facebook_url" value={localContact.facebook_url} onChange={handleChange} className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500" />
            </div> */}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
            <select name="status" value={localContact.status || "visible"} onChange={handleChange} className="w-full rounded-lg border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:ring-brand-500 outline-none border text-gray-500">
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
