"use server";

import { createClient } from "@/infrastructure/supabase/server";
import { revalidatePath } from "next/cache";
import { v2 as cloudinary } from "cloudinary";
import type {
  ServiceCategory,
  Service,
  ServiceWithRelations,
  ServiceFAQWithRelations,
  ServicePackageWithRelations,
  ActionState,
} from "@/core/types/services";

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
// CATEGORIES
// ═══════════════════════════════════════════════════════

export async function getServiceCategories(): Promise<ServiceCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("service_categories")
    .select("*")
    .order("name", { ascending: true });
  return error ? [] : (data ?? []);
}

export async function createServiceCategory(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  
  if (!name) return { error: "Nama kategori wajib diisi." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  const supabase = await createClient();
  
  const { error } = await supabase.from("service_categories").insert({ name, slug, description });

  if (error) {
    if (error.code === "23505") return { error: "Kategori dengan nama tersebut sudah ada." };
    return { error: "Gagal menambahkan kategori." };
  }

  revalidatePath("/admin/services/categories");
  return { success: true, message: "Kategori berhasil ditambahkan." };
}

export async function updateServiceCategory(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;

  if (!id || !name) return { error: "Data tidak valid." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  const supabase = await createClient();
  
  const { error } = await supabase.from("service_categories").update({ name, slug, description }).eq("id", id);

  if (error) {
    if (error.code === "23505") return { error: "Kategori dengan nama tersebut sudah ada." };
    return { error: "Gagal memperbarui kategori." };
  }

  revalidatePath("/admin/services/categories");
  return { success: true, message: "Kategori berhasil diperbarui." };
}

export async function deleteServiceCategory(id: string): Promise<ActionState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("service_categories").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus kategori." };

  revalidatePath("/admin/services/categories");
  return { success: true, message: "Kategori berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// SERVICES
// ═══════════════════════════════════════════════════════

export async function getServices(): Promise<ServiceWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select(`
      *,
      category:service_categories(*)
    `)
    .order("created_at", { ascending: false });

  if (error) return [];

  const services = await Promise.all(
    (data || []).map(async (srv) => {
      // get packages
      const { data: packages } = await supabase.from("service_packages").select("*").eq("service_id", srv.id).order("sort_order", { ascending: true });
      // get faqs
      const { data: faqs } = await supabase.from("service_faqs").select("*").eq("service_id", srv.id).order("sort_order", { ascending: true });

      return {
        ...srv,
        packages: packages ?? [],
        faqs: faqs ?? [],
      } as ServiceWithRelations;
    })
  );

  return services;
}

export async function createServiceAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const name = (formData.get("name") as string)?.trim();
  const category_id = (formData.get("category_id") as string) || null;
  const short_description = (formData.get("short_description") as string)?.trim() || null;
  const detailed_description = (formData.get("detailed_description") as string)?.trim() || null;
  const starting_price = formData.get("starting_price") ? parseFloat(formData.get("starting_price") as string) : null;
  const estimated_delivery_time = (formData.get("estimated_delivery_time") as string)?.trim() || null;
  const is_active = formData.get("is_active") === "true";
  const features = formData.getAll("features") as string[];
  
  const icon_file = formData.get("icon") as File | null;
  
  if (!name) return { error: "Nama layanan wajib diisi." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

  let icon_url = null;
  if (icon_file && icon_file.size > 0) {
    const uploaded = await uploadToCloudinary(icon_file, "RinelPortfolio/Services");
    if (uploaded) icon_url = uploaded;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("services")
    .insert({
      name,
      slug,
      category_id,
      short_description,
      detailed_description,
      starting_price,
      estimated_delivery_time,
      is_active,
      features,
      icon_url,
    });

  if (error) {
    if (error.code === "23505") return { error: "Layanan dengan nama tersebut sudah ada." };
    return { error: "Gagal menambahkan layanan." };
  }

  revalidatePath("/admin/services");
  return { success: true, message: "Layanan berhasil ditambahkan." };
}

export async function updateServiceAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();
  const category_id = (formData.get("category_id") as string) || null;
  const short_description = (formData.get("short_description") as string)?.trim() || null;
  const detailed_description = (formData.get("detailed_description") as string)?.trim() || null;
  const starting_price = formData.get("starting_price") ? parseFloat(formData.get("starting_price") as string) : null;
  const estimated_delivery_time = (formData.get("estimated_delivery_time") as string)?.trim() || null;
  const is_active = formData.get("is_active") === "true";
  const features = formData.getAll("features") as string[];
  const existing_icon = formData.get("existing_icon") as string | null;
  
  const icon_file = formData.get("icon") as File | null;

  if (!id || !name) return { error: "Data tidak valid." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

  let icon_url = existing_icon;
  if (icon_file && icon_file.size > 0) {
    const uploaded = await uploadToCloudinary(icon_file, "RinelPortfolio/Services");
    if (uploaded) icon_url = uploaded;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("services")
    .update({
      name,
      slug,
      category_id,
      short_description,
      detailed_description,
      starting_price,
      estimated_delivery_time,
      is_active,
      features,
      icon_url,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") return { error: "Layanan dengan nama tersebut sudah ada." };
    return { error: "Gagal memperbarui layanan." };
  }

  revalidatePath("/admin/services");
  return { success: true, message: "Layanan berhasil diperbarui." };
}

export async function deleteServiceAction(id: string): Promise<ActionState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus layanan." };

  revalidatePath("/admin/services");
  return { success: true, message: "Layanan berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// PACKAGES (Pricing)
// ═══════════════════════════════════════════════════════

export async function getServicePackages(): Promise<ServicePackageWithRelations[]> {
  const supabase = await createClient();
  const { data: rawPackages, error } = await supabase
    .from("service_packages")
    .select(`
      *,
      service:services(*)
    `)
    .order("sort_order", { ascending: true });

  if (error || !rawPackages) return [];

  const { data: allServices } = await supabase.from("services").select("*");
  const serviceMap = new Map((allServices || []).map((s) => [s.id, s]));

  return rawPackages.map((pkg) => {
    let serviceIds: string[] = [];
    let cleanDescription = pkg.description || null;

    if (pkg.service_ids && Array.isArray(pkg.service_ids) && pkg.service_ids.length > 0) {
      serviceIds = pkg.service_ids;
    } else if (pkg.description && pkg.description.includes("__SERVICE_IDS__:")) {
      const match = pkg.description.match(/__SERVICE_IDS__:(.*)$/);
      if (match) {
        try {
          serviceIds = JSON.parse(match[1]);
          cleanDescription = pkg.description.replace(/\n?__SERVICE_IDS__:.*$/, "").trim() || null;
        } catch {
          // ignore parse error
        }
      }
    }

    if (serviceIds.length === 0 && pkg.service_id) {
      serviceIds = [pkg.service_id];
    }

    const pkgServices = serviceIds.map((id) => serviceMap.get(id)).filter(Boolean) as Service[];
    const primaryService = pkgServices[0] || (pkg.service_id ? serviceMap.get(pkg.service_id) : null) || null;

    return {
      ...pkg,
      description: cleanDescription,
      service_id: pkg.service_id || (serviceIds[0] ?? null),
      service_ids: serviceIds,
      services: pkgServices,
      service: primaryService,
    } as ServicePackageWithRelations;
  });
}

export async function getPublicServicePackages(): Promise<ServicePackageWithRelations[]> {
  const allPackages = await getServicePackages();
  return allPackages.filter((p) => p.is_public !== false);
}

export async function createServicePackageAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const service_ids = formData.getAll("service_ids") as string[];
  const name = (formData.get("name") as string)?.trim();
  const price = parseFloat(formData.get("price") as string) || 0;
  const rawDescription = (formData.get("description") as string)?.trim() || null;
  const is_popular = formData.get("is_popular") === "true";
  const is_public = formData.get("is_public") !== "false";
  const sort_order = parseInt(formData.get("sort_order") as string) || 0;
  const features = formData.getAll("features") as string[];

  if (service_ids.length === 0 || !name) return { error: "Pilih minimal 1 layanan dan isi nama paket." };

  const primaryServiceId = service_ids[0] || null;
  const supabase = await createClient();

  const { error: insertErr } = await supabase.from("service_packages").insert({
    service_id: primaryServiceId,
    service_ids,
    name,
    price,
    description: rawDescription,
    is_popular,
    is_public,
    sort_order,
    features,
  });

  if (insertErr) {
    if (insertErr.code === "PGRST204") {
      const fallbackDesc = rawDescription
        ? `${rawDescription}\n__SERVICE_IDS__:${JSON.stringify(service_ids)}`
        : `__SERVICE_IDS__:${JSON.stringify(service_ids)}`;

      const { error: fallbackErr } = await supabase.from("service_packages").insert({
        service_id: primaryServiceId,
        name,
        price,
        description: fallbackDesc,
        is_popular,
        is_public,
        sort_order,
        features,
      });

      if (fallbackErr) return { error: `Gagal menambahkan paket: ${fallbackErr.message}` };
    } else {
      return { error: `Gagal menambahkan paket: ${insertErr.message}` };
    }
  }

  revalidatePath("/admin/services/packages");
  revalidatePath("/admin/home/preview");
  revalidatePath("/");
  return { success: true, message: "Paket berhasil ditambahkan." };
}

export async function updateServicePackageAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const id = formData.get("id") as string;
  const service_ids = formData.getAll("service_ids") as string[];
  const name = (formData.get("name") as string)?.trim();
  const price = parseFloat(formData.get("price") as string) || 0;
  const rawDescription = (formData.get("description") as string)?.trim() || null;
  const is_popular = formData.get("is_popular") === "true";
  const is_public = formData.get("is_public") !== "false";
  const sort_order = parseInt(formData.get("sort_order") as string) || 0;
  const features = formData.getAll("features") as string[];

  if (!id || service_ids.length === 0 || !name) return { error: "Pilih minimal 1 layanan dan isi nama paket." };

  const primaryServiceId = service_ids[0] || null;
  const supabase = await createClient();

  const { error: updateErr } = await supabase
    .from("service_packages")
    .update({
      service_id: primaryServiceId,
      service_ids,
      name,
      price,
      description: rawDescription,
      is_popular,
      is_public,
      sort_order,
      features,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (updateErr) {
    if (updateErr.code === "PGRST204") {
      const fallbackDesc = rawDescription
        ? `${rawDescription}\n__SERVICE_IDS__:${JSON.stringify(service_ids)}`
        : `__SERVICE_IDS__:${JSON.stringify(service_ids)}`;

      const { error: fallbackErr } = await supabase
        .from("service_packages")
        .update({
          service_id: primaryServiceId,
          name,
          price,
          description: fallbackDesc,
          is_popular,
          is_public,
          sort_order,
          features,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (fallbackErr) return { error: `Gagal memperbarui paket: ${fallbackErr.message}` };
    } else {
      return { error: `Gagal memperbarui paket: ${updateErr.message}` };
    }
  }

  revalidatePath("/admin/services/packages");
  revalidatePath("/admin/home/preview");
  revalidatePath("/");
  return { success: true, message: "Paket berhasil diperbarui." };
}

export async function deleteServicePackageAction(id: string): Promise<ActionState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("service_packages").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus paket." };

  revalidatePath("/admin/services/packages");
  return { success: true, message: "Paket berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// FAQS
// ═══════════════════════════════════════════════════════

export async function getServiceFaqs(): Promise<ServiceFAQWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("service_faqs")
    .select(`
      *,
      service:services(*)
    `)
    .order("sort_order", { ascending: true });
  return error ? [] : (data ?? []);
}

export async function createServiceFaqAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const service_id = formData.get("service_id") as string;
  const question = (formData.get("question") as string)?.trim();
  const answer = (formData.get("answer") as string)?.trim();
  const is_active = formData.get("is_active") === "true";
  const sort_order = parseInt(formData.get("sort_order") as string) || 0;

  if (!service_id || !question || !answer) return { error: "Data wajib diisi." };

  const supabase = await createClient();
  const { error } = await supabase.from("service_faqs").insert({
    service_id,
    question,
    answer,
    is_active,
    sort_order,
  });

  if (error) return { error: "Gagal menambahkan FAQ." };

  revalidatePath("/admin/services/faqs");
  return { success: true, message: "FAQ berhasil ditambahkan." };
}

export async function updateServiceFaqAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const id = formData.get("id") as string;
  const service_id = formData.get("service_id") as string;
  const question = (formData.get("question") as string)?.trim();
  const answer = (formData.get("answer") as string)?.trim();
  const is_active = formData.get("is_active") === "true";
  const sort_order = parseInt(formData.get("sort_order") as string) || 0;

  if (!id || !service_id || !question || !answer) return { error: "Data wajib diisi." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("service_faqs")
    .update({
      service_id,
      question,
      answer,
      is_active,
      sort_order,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: "Gagal memperbarui FAQ." };

  revalidatePath("/admin/services/faqs");
  return { success: true, message: "FAQ berhasil diperbarui." };
}

export async function deleteServiceFaqAction(id: string): Promise<ActionState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("service_faqs").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus FAQ." };

  revalidatePath("/admin/services/faqs");
  return { success: true, message: "FAQ berhasil dihapus." };
}
