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
  ServiceRequest,
  ServiceRequestWithRelations,
  Customer,
  CustomerWithRelations,
  ProjectRequirement,
  ProjectContract,
} from "@/core/types/services";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function uploadToCloudinary(file: File, folder: string): Promise<string | null> {
  if (!file || file.size === 0 || file.name === "undefined" || !file.name) return null;
  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    return new Promise((resolve) => {
      cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "auto",
        },
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload error:", error);
            resolve(null);
          } else {
            resolve(result?.secure_url || null);
          }
        }
      ).end(buffer);
    });
  } catch (err) {
    console.error("Cloudinary process error:", err);
    return null;
  }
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

// ═══════════════════════════════════════════════════════
// SERVICE REQUESTS (PUBLIC SUBMISSION & ADMIN MANAGEMENT)
// ═══════════════════════════════════════════════════════

export async function createServiceRequestAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const customer_name = (formData.get("customer_name") as string)?.trim();
  let customer_email = (formData.get("customer_email") as string)?.trim() || null;
  const customer_whatsapp = (formData.get("customer_whatsapp") as string)?.trim() || null;
  const company_name = (formData.get("company_name") as string)?.trim() || null;
  const project_title = (formData.get("project_title") as string)?.trim() || null;
  const message = (formData.get("message") as string)?.trim() || null;
  const budget_range = (formData.get("budget_range") as string)?.trim() || null;
  const timeline_preference = (formData.get("timeline_preference") as string)?.trim() || null;

  const rawServiceId = (formData.get("service_id") as string)?.trim();
  const rawPackageId = (formData.get("package_id") as string)?.trim();
  const service_name = (formData.get("service_name") as string)?.trim() || null;

  const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  const service_id = rawServiceId && uuidRegex.test(rawServiceId) ? rawServiceId : null;
  const package_id = rawPackageId && uuidRegex.test(rawPackageId) ? rawPackageId : null;

  const concept_file = formData.get("concept_file") as File | null;

  if (!customer_name) {
    return { error: "Nama pemohon wajib diisi." };
  }

  if (!customer_whatsapp && !customer_email) {
    return { error: "Silakan isi minimal 1 nomor WhatsApp atau Alamat Email untuk dihubungi." };
  }

  // If email is missing, generate fallback email so database insert won't fail
  if (!customer_email && customer_whatsapp) {
    const cleanPhone = customer_whatsapp.replace(/\D/g, "");
    customer_email = `${cleanPhone || "client"}@rineltech-client.temp`;
  }

  let concept_file_url = null;
  if (concept_file && concept_file.size > 0 && concept_file.name && concept_file.name !== "undefined") {
    try {
      const uploaded = await uploadToCloudinary(concept_file, "RinelPortfolio/ServiceRequests");
      if (uploaded) concept_file_url = uploaded;
    } catch (uploadErr) {
      console.error("Cloudinary file upload notice:", uploadErr);
      // Non-blocking fallback: proceed with request submission even if file upload had issue
    }
  }

  const supabase = await createClient();

  // Construct comprehensive formatted message containing all details
  const detailParts = [
    service_name ? `Service/Paket: ${service_name}` : null,
    company_name ? `Perusahaan/Perorangan: ${company_name}` : null,
    project_title ? `Judul Proyek: ${project_title}` : null,
    customer_whatsapp ? `WhatsApp: ${customer_whatsapp}` : null,
    budget_range ? `Anggaran: ${budget_range}` : null,
    timeline_preference ? `Target Timeline: ${timeline_preference}` : null,
    concept_file_url ? `File Konsep: ${concept_file_url}` : null,
  ].filter(Boolean);

  const formattedDetailText = detailParts.length > 0
    ? `\n\n--- DETAIL REQUEST ---\n${detailParts.join("\n")}`
    : "";

  const fullMessage = message ? `${message}${formattedDetailText}` : formattedDetailText.trim();

  // Tier 1: Try full insert into all columns
  const { error: err1 } = await supabase.from("service_requests").insert({
    customer_name,
    customer_email,
    customer_phone: customer_whatsapp,
    customer_whatsapp,
    company_name,
    project_title,
    message,
    budget_range,
    timeline_preference,
    service_id,
    package_id,
    service_name,
    concept_file_url,
    status: "pending",
  });

  if (!err1) {
    revalidatePath("/admin/service-requests");
    return {
      success: true,
      message: "Permintaan layanan Anda berhasil dikirim! Tim kami akan menghubungi Anda segera.",
    };
  }

  console.warn("Primary insert notice (attempting Tier 2 fallback):", err1.message);

  // Tier 2: Try standard fallback with message containing all details
  const { error: err2 } = await supabase.from("service_requests").insert({
    customer_name,
    customer_email,
    customer_phone: customer_whatsapp,
    company_name,
    project_title,
    message: fullMessage,
    service_id,
    status: "pending",
  });

  if (!err2) {
    revalidatePath("/admin/service-requests");
    return {
      success: true,
      message: "Permintaan layanan Anda berhasil dikirim! Tim kami akan menghubungi Anda segera.",
    };
  }

  console.warn("Tier 2 insert notice (attempting Tier 3 universal fallback):", err2.message);

  // Tier 3: Universal minimal insert (only customer_name, customer_email, message, status)
  const { error: err3 } = await supabase.from("service_requests").insert({
    customer_name,
    customer_email,
    message: fullMessage,
    status: "pending",
  });

  if (err3) {
    // Tier 4: Absolute minimal insert (only customer_name, customer_email, message)
    const { error: err4 } = await supabase.from("service_requests").insert({
      customer_name,
      customer_email,
      message: fullMessage,
    });

    if (err4) {
      console.error("All insert tiers failed:", err4);
      return { error: `Gagal mengirimkan pengajuan: ${err4.message}` };
    }
  }

  revalidatePath("/admin/service-requests");
  return {
    success: true,
    message: "Permintaan layanan Anda berhasil dikirim! Tim kami akan menghubungi Anda segera.",
  };
}

export async function getServiceRequests(): Promise<ServiceRequestWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("service_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return [];
  return data ?? [];
}

export async function updateServiceRequestStatus(
  id: string,
  status: "pending" | "approved" | "rejected" | "processed"
): Promise<ActionState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("service_requests")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return { error: "Gagal memperbarui status permintaan." };

  revalidatePath("/admin/service-requests");
  return { success: true, message: `Status permintaan diperbarui ke ${status}.` };
}

export async function deleteServiceRequestAction(id: string): Promise<ActionState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("service_requests").delete().eq("id", id);

  if (error) return { error: "Gagal menghapus permintaan layanan." };

  revalidatePath("/admin/service-requests");
  return { success: true, message: "Permintaan layanan berhasil dihapus." };
}

export async function processServiceRequestToCustomer(requestId: string): Promise<ActionState> {
  if (!requestId) return { error: "ID Permintaan tidak valid." };
  const supabase = await createClient();

  const { data: request, error: fetchErr } = await supabase
    .from("service_requests")
    .select("*")
    .eq("id", requestId)
    .maybeSingle();

  if (fetchErr || !request) return { error: "Permintaan layanan tidak ditemukan." };

  // Insert into customers table
  const { data: newCustomer, error: insertErr } = await supabase
    .from("customers")
    .insert({
      request_id: request.id,
      name: request.customer_name,
      email: request.customer_email,
      whatsapp: request.customer_whatsapp || request.customer_phone || null,
      company_name: request.company_name || null,
      status: "active",
    })
    .select()
    .single();

  if (insertErr) {
    console.error("Failed to convert request to customer:", insertErr);
    return { error: "Gagal memproses permintaan menjadi data customer." };
  }

  // Update request status to 'processed'
  await supabase
    .from("service_requests")
    .update({ status: "processed", updated_at: new Date().toISOString() })
    .eq("id", requestId);

  revalidatePath("/admin/service-requests");
  revalidatePath("/admin/customers");
  return {
    success: true,
    message: `Permintaan berhasil diproses! Customer "${request.customer_name}" telah ditambahkan.`,
  };
}

// ═══════════════════════════════════════════════════════
// CUSTOMERS MANAGEMENT
// ═══════════════════════════════════════════════════════

export async function getCustomers(): Promise<CustomerWithRelations[]> {
  const supabase = await createClient();
  const { data: customersData, error } = await supabase
    .from("customers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !customersData) return [];

  return Promise.all(
    customersData.map(async (cust) => {
      const { data: reqs } = await supabase
        .from("project_requirements")
        .select("*")
        .eq("customer_id", cust.id)
        .order("created_at", { ascending: false });

      const { data: contracts } = await supabase
        .from("project_contracts")
        .select("*")
        .eq("customer_id", cust.id)
        .order("created_at", { ascending: false });

      return {
        ...cust,
        requirements: reqs ?? [],
        contracts: contracts ?? [],
      } as CustomerWithRelations;
    })
  );
}

export async function getCustomerById(id: string): Promise<CustomerWithRelations | null> {
  if (!id) return null;
  const supabase = await createClient();

  const { data: cust, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !cust) return null;

  const { data: reqs } = await supabase
    .from("project_requirements")
    .select("*")
    .eq("customer_id", cust.id)
    .order("created_at", { ascending: false });

  const { data: contracts } = await supabase
    .from("project_contracts")
    .select("*")
    .eq("customer_id", cust.id)
    .order("created_at", { ascending: false });

  return {
    ...cust,
    requirements: reqs ?? [],
    contracts: contracts ?? [],
  } as CustomerWithRelations;
}

export async function deleteCustomerAction(id: string): Promise<ActionState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("customers").delete().eq("id", id);

  if (error) return { error: "Gagal menghapus customer." };

  revalidatePath("/admin/customers");
  return { success: true, message: "Customer berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// PROJECT REQUIREMENTS (PRD / REQUIREMENT GATHERING)
// ═══════════════════════════════════════════════════════

export async function createProjectRequirementAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const customer_id = (formData.get("customer_id") as string)?.trim();
  const title = (formData.get("title") as string)?.trim();
  const objective_scope = (formData.get("objective_scope") as string)?.trim() || null;
  const functional_requirements = (formData.get("functional_requirements") as string)?.trim() || null;
  const technical_stack = (formData.get("technical_stack") as string)?.trim() || null;
  const deliverables = (formData.get("deliverables") as string)?.trim() || null;
  const timeline_milestones = (formData.get("timeline_milestones") as string)?.trim() || null;
  const estimated_cost = (formData.get("estimated_cost") as string)?.trim() || null;
  const status = (formData.get("status") as string) || "draft";

  if (!customer_id || !title) {
    return { error: "Customer ID dan Judul Requirement wajib diisi." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("project_requirements").insert({
    customer_id,
    title,
    objective_scope,
    functional_requirements,
    technical_stack,
    deliverables,
    timeline_milestones,
    estimated_cost,
    status,
  });

  if (error) return { error: "Gagal membuat requirement project." };

  revalidatePath("/admin/customers");
  return { success: true, message: "Project Requirement berhasil dibuat." };
}

export async function updateProjectRequirementAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const id = (formData.get("id") as string)?.trim();
  const title = (formData.get("title") as string)?.trim();
  const objective_scope = (formData.get("objective_scope") as string)?.trim() || null;
  const functional_requirements = (formData.get("functional_requirements") as string)?.trim() || null;
  const technical_stack = (formData.get("technical_stack") as string)?.trim() || null;
  const deliverables = (formData.get("deliverables") as string)?.trim() || null;
  const timeline_milestones = (formData.get("timeline_milestones") as string)?.trim() || null;
  const estimated_cost = (formData.get("estimated_cost") as string)?.trim() || null;
  const status = (formData.get("status") as string) || "draft";

  if (!id || !title) return { error: "Data requirement tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_requirements")
    .update({
      title,
      objective_scope,
      functional_requirements,
      technical_stack,
      deliverables,
      timeline_milestones,
      estimated_cost,
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: "Gagal memperbarui project requirement." };

  revalidatePath("/admin/customers");
  return { success: true, message: "Project Requirement berhasil diperbarui." };
}

export async function deleteProjectRequirementAction(id: string): Promise<ActionState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("project_requirements").delete().eq("id", id);

  if (error) return { error: "Gagal menghapus requirement." };

  revalidatePath("/admin/customers");
  return { success: true, message: "Project Requirement berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// PROJECT CONTRACTS (KONTRAK KERJA SAMA)
// ═══════════════════════════════════════════════════════

export async function createProjectContractAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const customer_id = (formData.get("customer_id") as string)?.trim();
  const requirement_id = (formData.get("requirement_id") as string)?.trim();
  const project_title = (formData.get("project_title") as string)?.trim();
  const contract_value = (formData.get("contract_value") as string)?.trim() || null;
  const scope_of_work = (formData.get("scope_of_work") as string)?.trim() || null;
  const payment_terms = (formData.get("payment_terms") as string)?.trim() || null;
  const timeline_deliverables = (formData.get("timeline_deliverables") as string)?.trim() || null;
  const intellectual_property_clause = (formData.get("intellectual_property_clause") as string)?.trim() || null;
  const warranty_maintenance_clause = (formData.get("warranty_maintenance_clause") as string)?.trim() || null;
  const second_party_name = (formData.get("second_party_name") as string)?.trim() || null;

  if (!customer_id || !requirement_id || !project_title) {
    return { error: "Customer, Requirement, dan Judul Proyek wajib diisi." };
  }

  const contract_number = `RNT-CTR-${Date.now().toString().slice(-6)}`;

  const supabase = await createClient();
  const { error } = await supabase.from("project_contracts").insert({
    customer_id,
    requirement_id,
    contract_number,
    project_title,
    contract_value,
    scope_of_work,
    payment_terms,
    timeline_deliverables,
    intellectual_property_clause,
    warranty_maintenance_clause,
    first_party_name: "Rinel Tech Nusantara",
    second_party_name,
    status: "draft",
  });

  if (error) {
    console.error("Failed to create contract:", error);
    return { error: "Gagal membuat kontrak kerja sama." };
  }

  revalidatePath("/admin/customers");
  return { success: true, message: "Kontrak Kerja Sama berhasil dibuat." };
}

export async function updateProjectContractAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const id = (formData.get("id") as string)?.trim();
  const project_title = (formData.get("project_title") as string)?.trim();
  const contract_value = (formData.get("contract_value") as string)?.trim() || null;
  const scope_of_work = (formData.get("scope_of_work") as string)?.trim() || null;
  const payment_terms = (formData.get("payment_terms") as string)?.trim() || null;
  const timeline_deliverables = (formData.get("timeline_deliverables") as string)?.trim() || null;
  const intellectual_property_clause = (formData.get("intellectual_property_clause") as string)?.trim() || null;
  const warranty_maintenance_clause = (formData.get("warranty_maintenance_clause") as string)?.trim() || null;
  const second_party_name = (formData.get("second_party_name") as string)?.trim() || null;
  const status = (formData.get("status") as string) || "draft";

  if (!id || !project_title) return { error: "Data kontrak tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_contracts")
    .update({
      project_title,
      contract_value,
      scope_of_work,
      payment_terms,
      timeline_deliverables,
      intellectual_property_clause,
      warranty_maintenance_clause,
      second_party_name,
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: "Gagal memperbarui kontrak kerja sama." };

  revalidatePath("/admin/customers");
  return { success: true, message: "Kontrak Kerja Sama berhasil diperbarui." };
}

export async function deleteProjectContractAction(id: string): Promise<ActionState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("project_contracts").delete().eq("id", id);

  if (error) return { error: "Gagal menghapus kontrak." };

  revalidatePath("/admin/customers");
  return { success: true, message: "Kontrak Kerja Sama berhasil dihapus." };
}

export async function getProjectRequirementById(id: string): Promise<(ProjectRequirement & { customer?: Customer | null }) | null> {
  if (!id) return null;
  const supabase = await createClient();
  const { data: req, error } = await supabase
    .from("project_requirements")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !req) return null;

  const { data: customer } = await supabase
    .from("customers")
    .select("*")
    .eq("id", req.customer_id)
    .maybeSingle();

  return {
    ...req,
    customer: customer || null,
  };
}

export async function getProjectContractById(id: string): Promise<(ProjectContract & { customer?: Customer | null; requirement?: ProjectRequirement | null }) | null> {
  if (!id) return null;
  const supabase = await createClient();
  const { data: ctr, error } = await supabase
    .from("project_contracts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !ctr) return null;

  const { data: customer } = await supabase
    .from("customers")
    .select("*")
    .eq("id", ctr.customer_id)
    .maybeSingle();

  const { data: requirement } = await supabase
    .from("project_requirements")
    .select("*")
    .eq("id", ctr.requirement_id)
    .maybeSingle();

  return {
    ...ctr,
    customer: customer || null,
    requirement: requirement || null,
  };
}


