"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  LayoutTemplate, 
  Building2, 
  Sparkles, 
  FolderOpen, 
  MessageSquareQuote, 
  Send,
  GripVertical,
  Eye,
  Save,
  CheckCircle2,
  Settings2,
  ChevronRight,
  MonitorPlay,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { toast } from "sonner";
import type { PortfolioProjectWithRelations } from "@/core/types/portfolio";
import type { HomeSettings } from "@/core/types/home";
import { useHomeSettingsStore } from "@/stores/home-settings-store";
import { publishHomeSettings } from "@/core/actions/home";
import { useEffect } from "react";

type HomeSettingsClientProps = {
  projects: PortfolioProjectWithRelations[];
  services: any[];
  testimonials: any[];
  initialSettings: HomeSettings;
};

type Section = {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string[];
  isActive: boolean;
  href: string;
};

const initialSections: Section[] = [
  {
    id: "hero",
    title: "Hero Section",
    icon: <LayoutTemplate className="text-blue-500" size={24} />,
    description: [
      "Headline utama",
      "Subheadline",
      "CTA button (Hubungi / Konsultasi)",
      "Background image / video",
    ],
    isActive: true,
    href: "/admin/home/hero",
  },
  {
    id: "about",
    title: "About Company",
    icon: <Building2 className="text-emerald-500" size={24} />,
    description: [
      "Deskripsi singkat brand",
      "Visi / misi",
      "Jumlah project, client, pengalaman",
    ],
    isActive: true,
    href: "/admin/home/about",
  },
  {
    id: "portfolio",
    title: "Portfolio Section",
    icon: <FolderOpen className="text-purple-500" size={24} />,
    description: [
      "Judul & Subtitle section portfolio",
      "Batas maksimal proyek ditampilkan",
      "Visibilitas section",
    ],
    isActive: true,
    href: "/admin/home/portfolio",
  },
  {
    id: "testimonials",
    title: "Clients & Testimonials",
    icon: <MessageSquareQuote className="text-indigo-500" size={24} />,
    description: [
      "Judul & Subtitle ulasan klien",
      "Visibilitas section ulasan/klien",
    ],
    isActive: true,
    href: "/admin/home/clients",
  },
  {
    id: "services",
    title: "Services Section",
    icon: <Sparkles className="text-amber-500" size={24} />,
    description: [
      "Judul & Subtitle section paket/layanan",
      "Visibilitas section layanan",
    ],
    isActive: true,
    href: "/admin/home/services",
  },
  {
    id: "contact",
    title: "Contact CTA",
    icon: <Send className="text-red-500" size={24} />,
    description: [
      "Form konsultasi cepat",
      "WhatsApp button",
      "Email & social media",
    ],
    isActive: true,
    href: "/admin/home/contact",
  },
];

export function HomeSettingsClient({
  projects,
  services,
  testimonials,
  initialSettings,
}: HomeSettingsClientProps) {
  const { settings, isHydrated, setSettings, updateOrder } = useHomeSettingsStore();
  const [sections, setSections] = useState<Section[]>(initialSections);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    if (!isHydrated) {
      setSettings(initialSettings);
    }
  }, [isHydrated, initialSettings, setSettings]);

  // Sync sections order with Zustand store
  useEffect(() => {
    if (settings?.section_order) {
      const orderedSections = settings.section_order.map(id => initialSections.find(s => s.id === id)).filter(Boolean) as Section[];
      if (orderedSections.length === initialSections.length) {
        setSections(orderedSections);
      }
    }
  }, [settings?.section_order]);

  const moveSection = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === sections.length - 1) return;

    const newSections = [...sections];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    
    // Swap
    [newSections[index], newSections[targetIndex]] = [newSections[targetIndex], newSections[index]];
    
    setSections(newSections);
    updateOrder(newSections.map(s => s.id));
  };

  const toggleSection = (id: string) => {
    setSections(sections.map(s => 
      s.id === id ? { ...s, isActive: !s.isActive } : s
    ));
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    const { error } = await publishHomeSettings();
    setIsPublishing(false);
    
    if (error) {
      toast.error(error);
    } else {
      toast.success("Home page published successfully!");
    }
  };

  const handlePreview = () => {
    // window.open("/", "_blank");
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Home (Landing Page)
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Menu ini biasanya bukan satu halaman statis, tetapi kumpulan section yang bisa diubah dari dashboard.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => {}}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all bg-white text-gray-900 shadow-sm`}
            >
              Draft Mode
            </button>
            <button
              onClick={() => {}}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all hidden`}
            >
              Draft Mode
            </button>
          </div>
          
          <Link
            href="/admin/home/preview"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-50 hover:text-brand-600 transition-all"
          >
            <MonitorPlay size={16} />
            Preview
          </Link>

          <button
            onClick={handlePublish}
            disabled={isPublishing}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-50 transition-all"
          >
            {isPublishing ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
            ) : (
              <CheckCircle2 size={16} />
            )}
            Publish to Live
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        
        {/* Sub-header section inside card */}
        <div className="border-b border-gray-200 bg-gray-50/50 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600">
              <LayoutTemplate size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Home Configuration</h2>
              <p className="text-sm text-gray-500">
                Mengatur seluruh konten landing page publik tanpa perlu mengubah kode.
              </p>
            </div>
          </div>
        </div>

        {/* Sections Grid/List */}
        <div className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              Page Sections (Drag & Drop order)
            </h3>
            <span className="text-xs text-gray-400">
              {sections.filter(s => s.isActive).length} of {sections.length} active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sections.map((section, index) => (
              <div 
                key={section.id}
                className={`group relative flex flex-col justify-between rounded-xl border ${
                  section.isActive 
                    ? "border-gray-200 bg-white hover:border-brand-300 hover:shadow-md" 
                    : "border-dashed border-gray-300 bg-gray-50 opacity-75"
                } p-5 transition-all duration-200`}
              >
                
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${section.isActive ? 'bg-gray-50' : 'bg-gray-100'}`}>
                      {section.icon}
                    </div>
                    <div>
                      <h4 className={`font-semibold ${section.isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                        {section.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <button 
                          onClick={() => toggleSection(section.id)}
                          className={`text-xs font-medium px-2 py-0.5 rounded-full border transition-colors ${
                            section.isActive 
                              ? "bg-green-50 text-green-700 border-green-200" 
                              : "bg-gray-100 text-gray-500 border-gray-200"
                          }`}
                        >
                          {section.isActive ? "Visible" : "Hidden"}
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Reorder controls (alternative to pure drag & drop for now) */}
                  <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => moveSection(index, "up")}
                      disabled={index === 0}
                      className="p-1 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button 
                      onClick={() => moveSection(index, "down")}
                      disabled={index === sections.length - 1}
                      className="p-1 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                    >
                      <ArrowDown size={16} />
                    </button>
                  </div>
                </div>

                {/* Features List */}
                <ul className="space-y-2 mb-6">
                  {section.description.map((desc, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-300" />
                      <span>{desc}</span>
                    </li>
                  ))}
                </ul>

                {/* Action button */}
                <div className="mt-auto pt-4 border-t border-gray-100">
                  <Link 
                    href={section.href}
                    className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      section.isActive 
                        ? "bg-brand-50 text-brand-700 hover:bg-brand-100" 
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    <Settings2 size={16} />
                    Configure Section
                  </Link>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
