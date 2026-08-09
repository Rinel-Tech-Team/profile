"use server";

import { createClient } from "@/infrastructure/supabase/server";
import { revalidatePath } from "next/cache";
import type { HomeSettings } from "@/core/types/home";
import { getSession } from "@/infrastructure/session/session";

const DEFAULT_MOCK_SETTINGS: HomeSettings = {
  id: "draft",
  hero: { headline: "Solusi Teknologi Terintegrasi untuk Masa Depan Digital Anda", subheadline: "Mendorong inovasi bisnis melalui pengembangan perangkat lunak, arsitektur cloud terpercaya, dan transformasi digital menyeluruh.", cta_text: "Hubungi Kami", cta_link: "#contact", background_url: "", status: "visible" },
  about: { description: "Sebagai penyedia teknologi terkemuka, kami berkomitmen untuk memberikan solusi TI yang inovatif, andal, dan dapat diandalkan untuk berbagai sektor industri. Dengan pengalaman bertahun-tahun, tim ahli kami merancang arsitektur sistem yang mengoptimalkan efisiensi operasional dan mempercepat pertumbuhan bisnis klien kami di era digital.", vision: "Menjadi mitra transformasi digital terdepan di Indonesia.", mission: "Memberikan solusi teknologi berkualitas tinggi dan bernilai tambah.", project_count: 50, client_count: 20, experience_years: 5, image_url: "", status: "visible" },
  services: { section_title: "Paket Solusi Teknologi", section_description: "Layanan terstruktur yang dapat disesuaikan dengan skala dan target kebutuhan bisnis Anda.", service_ids: [], status: "visible" },
  portfolio: { section_title: "Portofolio Proyek Unggulan", section_description: "Kumpulan solusi teknologi yang telah kami implementasikan untuk membantu transformasi operasional klien kami.", project_ids: [], max_items: 3, status: "visible" },
  testimonials: { section_title: "Apa Kata Klien Kami", section_description: "Kepercayaan klien adalah bukti komitmen dan dedikasi kami dalam memberikan hasil terbaik.", status: "visible" },
  contact: { section_title: "Mari Berkolaborasi", section_subtitle: "Hubungi tim kami untuk mendiskusikan kebutuhan arsitektur sistem, perangkat lunak, maupun solusi digital bisnis Anda.", whatsapp_number: "628123456789", email: "contact@rineltech.com", facebook_url: "", instagram_url: "https://instagram.com/rineltech", linkedin_url: "https://linkedin.com/company/rineltech", status: "visible" },
  section_order: ["hero", "about", "portfolio", "testimonials", "services", "contact"],
  updated_at: new Date().toISOString()
};

/**
 * Get Home Settings (draft or published)
 */
export async function getHomeSettings(status: "draft" | "published" = "published"): Promise<HomeSettings> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("home_settings")
    .select("*")
    .eq("id", status)
    .single();

  if (error || !data) {
    console.error(`Error fetching ${status} home settings, falling back to mock:`, error?.message);
    return { ...DEFAULT_MOCK_SETTINGS, id: status };
  }

  return data as HomeSettings;
}

/**
 * Save Home Settings to Draft
 */
export async function saveHomeSettingsDraft(settings: Omit<HomeSettings, "id" | "updated_at">) {
  const session = await getSession();
  if (!session) return { error: "Unauthorized" };

  const supabase = await createClient();

  const { error } = await supabase
    .from("home_settings")
    .update({
      hero: settings.hero,
      about: settings.about,
      services: settings.services,
      portfolio: settings.portfolio,
      testimonials: settings.testimonials,
      contact: settings.contact,
      section_order: settings.section_order,
      updated_at: new Date().toISOString(),
    })
    .eq("id", "draft");

  if (error) {
    console.error("Error saving draft settings:", error);
    return { error: error.message };
  }

  return { success: true };
}

/**
 * Publish Home Settings (Copies Draft to Published)
 */
export async function publishHomeSettings() {
  const session = await getSession();
  if (!session) return { error: "Unauthorized" };

  const supabase = await createClient();

  // 1. Get draft
  const { data: draft, error: fetchError } = await supabase
    .from("home_settings")
    .select("*")
    .eq("id", "draft")
    .single();

  if (fetchError || !draft) {
    return { error: fetchError?.message || "Draft not found" };
  }

  // 2. Overwrite published
  const { error: updateError } = await supabase
    .from("home_settings")
    .update({
      hero: draft.hero,
      about: draft.about,
      services: draft.services,
      portfolio: draft.portfolio,
      testimonials: draft.testimonials,
      contact: draft.contact,
      section_order: draft.section_order,
      updated_at: new Date().toISOString(),
    })
    .eq("id", "published");

  if (updateError) {
    return { error: updateError.message };
  }

  revalidatePath("/");
  revalidatePath("/admin/home");
  
  return { success: true };
}
