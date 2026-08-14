"use server";

import { createClient } from "@/infrastructure/supabase/server";
import { revalidatePath } from "next/cache";
import { v2 as cloudinary } from "cloudinary";
import type {
  ClientIndustry,
  ClientWithRelations,
  ClientTestimonialWithRelations,
  ClientIndustryFormState,
  ClientFormState,
  ClientTestimonialFormState,
} from "@/core/types/clients";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function uploadToCloudinary(file: File, folder: string): Promise<string | null> {
  if (!file || file.size === 0 || file.name === "undefined") return null;
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder,
        format: "webp",
        quality: "auto",
        fetch_format: "auto",
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result?.secure_url || null);
      }
    ).end(buffer);
  });
}

// ═══════════════════════════════════════════════════════
// INDUSTRIES
// ═══════════════════════════════════════════════════════

export async function getClientIndustries(): Promise<ClientIndustry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("client_industries")
    .select("*")
    .order("name", { ascending: true });
  return error ? [] : (data ?? []);
}

export async function createClientIndustry(
  _prevState: ClientIndustryFormState,
  formData: FormData,
): Promise<ClientIndustryFormState> {
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "Nama industri wajib diisi." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  const supabase = await createClient();
  const { error } = await supabase.from("client_industries").insert({ name, slug });

  if (error) {
    if (error.code === "23505") return { error: "Industri dengan nama tersebut sudah ada." };
    return { error: "Gagal menambahkan industri." };
  }

  revalidatePath("/admin/clients/industries");
  return { success: true, message: "Industri berhasil ditambahkan." };
}

export async function updateClientIndustry(
  _prevState: ClientIndustryFormState,
  formData: FormData,
): Promise<ClientIndustryFormState> {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();

  if (!id || !name) return { error: "Data tidak valid." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  const supabase = await createClient();
  const { error } = await supabase.from("client_industries").update({ name, slug }).eq("id", id);

  if (error) {
    if (error.code === "23505") return { error: "Industri dengan nama tersebut sudah ada." };
    return { error: "Gagal memperbarui industri." };
  }

  revalidatePath("/admin/clients/industries");
  return { success: true, message: "Industri berhasil diperbarui." };
}

export async function deleteClientIndustry(id: string): Promise<ClientIndustryFormState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("client_industries").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus industri." };

  revalidatePath("/admin/clients/industries");
  return { success: true, message: "Industri berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// CLIENTS
// ═══════════════════════════════════════════════════════

export async function getClients(): Promise<ClientWithRelations[]> {
  const supabase = await createClient();
  // We use left join to industries
  const { data, error } = await supabase
    .from("clients")
    .select(`
      *,
      industry:client_industries(*)
    `)
    .order("created_at", { ascending: false });

  if (error) return [];

  // Manual project count calculation since we don't have client_id in portfolio_projects fully defined here.
  // If portfolio_projects doesn't have client_id yet, project_count will be 0.
  // We can try to query it, if it fails, fallback to 0.
  const clientsWithRelations = await Promise.all(
    (data || []).map(async (client) => {
      let project_count = 0;
      try {
        const { count } = await supabase
          .from("portfolio_projects")
          .select("id", { count: "exact", head: true })
          .eq("client_id", client.id);
        if (count !== null) project_count = count;
      } catch (e) {
        // Fallback if column client_id does not exist
      }

      return {
        ...client,
        project_count,
      } as ClientWithRelations;
    })
  );

  return clientsWithRelations;
}

export async function getPublicClients(): Promise<ClientWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select(`
      *,
      industry:client_industries(*)
    `)
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (error) return [];

  const clientsWithRelations = await Promise.all(
    (data || []).map(async (client) => {
      let project_count = 0;
      try {
        const { count } = await supabase
          .from("portfolio_projects")
          .select("id", { count: "exact", head: true })
          .eq("client_id", client.id);
        if (count !== null) project_count = count;
      } catch (e) {
        // Fallback if column client_id does not exist
      }

      return {
        ...client,
        project_count,
      } as ClientWithRelations;
    })
  );

  return clientsWithRelations;
}

export async function createClientAction(
  _prevState: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const company_name = (formData.get("company_name") as string)?.trim();
  const industry_id = (formData.get("industry_id") as string) || null;
  const website = (formData.get("website") as string)?.trim() || null;
  const is_public = formData.get("is_public") === "true";
  
  const logo_file = formData.get("logo") as File | null;
  
  if (!company_name) return { error: "Nama perusahaan wajib diisi." };

  let logo_url = null;
  if (logo_file && logo_file.size > 0) {
    const uploaded = await uploadToCloudinary(logo_file, "RinelPortfolio/Clients");
    if (uploaded) logo_url = uploaded;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("clients")
    .insert({
      company_name,
      industry_id,
      website,
      is_public,
      logo_url,
    });

  if (error) {
    return { error: "Gagal menambahkan client." };
  }

  revalidatePath("/admin/clients/list");
  return { success: true, message: "Client berhasil ditambahkan." };
}

export async function updateClientAction(
  _prevState: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const id = formData.get("id") as string;
  const company_name = (formData.get("company_name") as string)?.trim();
  const industry_id = (formData.get("industry_id") as string) || null;
  const website = (formData.get("website") as string)?.trim() || null;
  const is_public = formData.get("is_public") === "true";
  const existing_logo = formData.get("existing_logo") as string | null;
  
  const logo_file = formData.get("logo") as File | null;

  if (!id || !company_name) return { error: "Data tidak valid." };

  let logo_url = existing_logo;
  if (logo_file && logo_file.size > 0) {
    const uploaded = await uploadToCloudinary(logo_file, "RinelPortfolio/Clients");
    if (uploaded) logo_url = uploaded;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("clients")
    .update({
      company_name,
      industry_id,
      website,
      is_public,
      logo_url,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { error: "Gagal memperbarui client." };
  }

  revalidatePath("/admin/clients/list");
  return { success: true, message: "Client berhasil diperbarui." };
}

export async function deleteClientAction(id: string): Promise<ClientFormState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus client." };

  revalidatePath("/admin/clients/list");
  return { success: true, message: "Client berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// TESTIMONIALS
// ═══════════════════════════════════════════════════════

export async function getClientTestimonials(): Promise<ClientTestimonialWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("client_testimonials")
    .select(`
      *,
      client:clients(*)
    `)
    .order("created_at", { ascending: false });
  return error ? [] : (data ?? []);
}

export async function getPublicClientTestimonials(): Promise<ClientTestimonialWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("client_testimonials")
    .select(`
      *,
      client:clients(*)
    `)
    .eq("is_public", true)
    .order("created_at", { ascending: false });
  return error ? [] : (data ?? []);
}

export async function createClientTestimonial(
  _prevState: ClientTestimonialFormState,
  formData: FormData,
): Promise<ClientTestimonialFormState> {
  const client_id = formData.get("client_id") as string;
  const content = (formData.get("content") as string)?.trim();
  const rating = parseInt(formData.get("rating") as string) || 5;
  const is_public = formData.get("is_public") === "true";
  const author_name = (formData.get("author_name") as string)?.trim() || null;
  const author_position = (formData.get("author_position") as string)?.trim() || null;
  
  const avatar_file = formData.get("avatar") as File | null;
  let avatar_url = (formData.get("avatar_url") as string)?.trim() || null;

  if (avatar_file && avatar_file.size > 0) {
    const uploaded = await uploadToCloudinary(avatar_file, "RinelPortfolio/Testimonials");
    if (uploaded) avatar_url = uploaded;
  }

  if (!client_id || !content) return { error: "Klien dan konten wajib diisi." };

  const supabase = await createClient();
  const { error } = await supabase.from("client_testimonials").insert({
    client_id,
    content,
    rating,
    is_public,
    author_name,
    author_position,
    avatar_url,
  });

  if (error) return { error: "Gagal menambahkan testimoni." };

  revalidatePath("/admin/clients/testimonials");
  revalidatePath("/admin/home/preview");
  revalidatePath("/");
  return { success: true, message: "Testimoni berhasil ditambahkan." };
}

export async function updateClientTestimonial(
  _prevState: ClientTestimonialFormState,
  formData: FormData,
): Promise<ClientTestimonialFormState> {
  const id = formData.get("id") as string;
  const client_id = formData.get("client_id") as string;
  const content = (formData.get("content") as string)?.trim();
  const rating = parseInt(formData.get("rating") as string) || 5;
  const is_public = formData.get("is_public") === "true";
  const author_name = (formData.get("author_name") as string)?.trim() || null;
  const author_position = (formData.get("author_position") as string)?.trim() || null;
  const existing_avatar = formData.get("existing_avatar") as string | null;

  const avatar_file = formData.get("avatar") as File | null;
  let avatar_url = existing_avatar || (formData.get("avatar_url") as string)?.trim() || null;

  if (avatar_file && avatar_file.size > 0) {
    const uploaded = await uploadToCloudinary(avatar_file, "RinelPortfolio/Testimonials");
    if (uploaded) avatar_url = uploaded;
  }

  if (!id || !client_id || !content) return { error: "Data tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("client_testimonials")
    .update({
      client_id,
      content,
      rating,
      is_public,
      author_name,
      author_position,
      avatar_url,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: "Gagal memperbarui testimoni." };

  revalidatePath("/admin/clients/testimonials");
  revalidatePath("/admin/home/preview");
  revalidatePath("/");
  return { success: true, message: "Testimoni berhasil diperbarui." };
}

export async function deleteClientTestimonial(id: string): Promise<ClientTestimonialFormState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("client_testimonials").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus testimoni." };

  revalidatePath("/admin/clients/testimonials");
  return { success: true, message: "Testimoni berhasil dihapus." };
}
