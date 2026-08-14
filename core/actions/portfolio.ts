// ─── Application Layer: Portfolio Server Actions ───
// Server Actions untuk CRUD portfolio projects, categories, dan technologies

"use server";

import { createClient } from "@/infrastructure/supabase/server";
import { revalidatePath } from "next/cache";
import type {
  CategoryFormState,
  TechnologyFormState,
  ProjectFormState,
  PortfolioCategory,
  PortfolioTechnology,
  PortfolioProject,
  PortfolioProjectWithRelations,
} from "@/core/types/portfolio";
import { v2 as cloudinary } from "cloudinary";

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

/** Ambil semua categories */
export async function getCategories(): Promise<PortfolioCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("portfolio_categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to fetch categories:", error);
    return [];
  }
  return data ?? [];
}

/** Tambah category baru */
export async function createCategory(
  _prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;

  if (!name) {
    return { error: "Nama kategori wajib diisi." };
  }

  // Generate slug dari name
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const supabase = await createClient();
  const { error } = await supabase
    .from("portfolio_categories")
    .insert({ name, slug, description });

  if (error) {
    if (error.code === "23505") {
      return { error: "Kategori dengan nama tersebut sudah ada." };
    }
    return { error: "Gagal menambahkan kategori. Silakan coba lagi." };
  }

  revalidatePath("/admin/portfolio/categories");
  return { success: true, message: "Kategori berhasil ditambahkan." };
}

/** Update category */
export async function updateCategory(
  _prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;

  if (!id || !name) {
    return { error: "Data tidak valid." };
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const supabase = await createClient();
  const { error } = await supabase
    .from("portfolio_categories")
    .update({ name, slug, description, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: "Kategori dengan nama tersebut sudah ada." };
    }
    return { error: "Gagal memperbarui kategori." };
  }

  revalidatePath("/admin/portfolio/categories");
  return { success: true, message: "Kategori berhasil diperbarui." };
}

/** Hapus category */
export async function deleteCategory(id: string): Promise<CategoryFormState> {
  if (!id) return { error: "ID tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("portfolio_categories")
    .delete()
    .eq("id", id);

  if (error) {
    return { error: "Gagal menghapus kategori. Pastikan tidak ada proyek yang menggunakan kategori ini." };
  }

  revalidatePath("/admin/portfolio/categories");
  return { success: true, message: "Kategori berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// TECHNOLOGIES
// ═══════════════════════════════════════════════════════

/** Ambil semua technologies */
export async function getTechnologies(): Promise<PortfolioTechnology[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("portfolio_technologies")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to fetch technologies:", error);
    return [];
  }
  return data ?? [];
}

/** Tambah technology baru */
export async function createTechnology(
  _prevState: TechnologyFormState,
  formData: FormData,
): Promise<TechnologyFormState> {
  const name = (formData.get("name") as string)?.trim();
  const icon_url = (formData.get("icon_url") as string)?.trim() || null;

  if (!name) {
    return { error: "Nama teknologi wajib diisi." };
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const supabase = await createClient();
  const { error } = await supabase
    .from("portfolio_technologies")
    .insert({ name, slug, icon_url });

  if (error) {
    if (error.code === "23505") {
      return { error: "Teknologi dengan nama tersebut sudah ada." };
    }
    return { error: "Gagal menambahkan teknologi." };
  }

  revalidatePath("/admin/portfolio/technologies");
  return { success: true, message: "Teknologi berhasil ditambahkan." };
}

/** Update technology */
export async function updateTechnology(
  _prevState: TechnologyFormState,
  formData: FormData,
): Promise<TechnologyFormState> {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();
  const icon_url = (formData.get("icon_url") as string)?.trim() || null;

  if (!id || !name) {
    return { error: "Data tidak valid." };
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const supabase = await createClient();
  const { error } = await supabase
    .from("portfolio_technologies")
    .update({ name, slug, icon_url })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: "Teknologi dengan nama tersebut sudah ada." };
    }
    return { error: "Gagal memperbarui teknologi." };
  }

  revalidatePath("/admin/portfolio/technologies");
  return { success: true, message: "Teknologi berhasil diperbarui." };
}

/** Hapus technology */
export async function deleteTechnology(id: string): Promise<TechnologyFormState> {
  if (!id) return { error: "ID tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("portfolio_technologies")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting technology:", error);
    return { error: `Gagal menghapus teknologi: ${error.message}` };
  }

  revalidatePath("/admin/portfolio/technologies");
  revalidatePath("/admin/portfolio");
  return { success: true, message: "Teknologi berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// PROJECTS
// ═══════════════════════════════════════════════════════

export async function getProjects(): Promise<PortfolioProjectWithRelations[]> {
  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch projects:", error);
    return [];
  }

  const projectsWithRelations = await Promise.all(
    (projects ?? []).map(async (project) => {
      // Technologies
      const { data: techJunctions } = await supabase
        .from("portfolio_project_technologies")
        .select("technology_id")
        .eq("project_id", project.id);

      let technologies: PortfolioTechnology[] = [];
      if (techJunctions && techJunctions.length > 0) {
        const techIds = techJunctions.map((j) => j.technology_id);
        const { data: techs } = await supabase
          .from("portfolio_technologies")
          .select("*")
          .in("id", techIds);
        technologies = techs ?? [];
      }

      // Categories
      const { data: catJunctions } = await supabase
        .from("portfolio_project_categories")
        .select("category_id")
        .eq("project_id", project.id);

      let categories: PortfolioCategory[] = [];
      if (catJunctions && catJunctions.length > 0) {
        const catIds = catJunctions.map((j) => j.category_id);
        const { data: cats } = await supabase
          .from("portfolio_categories")
          .select("*")
          .in("id", catIds);
        categories = cats ?? [];
      }

      // Gallery images
      const { data: gallery } = await supabase
        .from("portfolio_gallery_images")
        .select("*")
        .eq("project_id", project.id)
        .order("sort_order", { ascending: true });

      // Client info
      let client = null;
      if (project.client_id) {
        const { data: clientData } = await supabase
          .from("clients")
          .select("id, company_name, logo_url, website")
          .eq("id", project.client_id)
          .maybeSingle();
        client = clientData ?? null;
      }

      return {
        ...project,
        technologies,
        categories,
        gallery_images: gallery ?? [],
        client,
      } as PortfolioProjectWithRelations;
    }),
  );

  return projectsWithRelations;
}

/** Ambil hanya featured projects */
export async function getFeaturedProjects(): Promise<PortfolioProjectWithRelations[]> {
  const allProjects = await getProjects();
  return allProjects.filter((p) => p.is_featured);
}

/** Tambah project baru */
export async function createProject(
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const project_name = (formData.get("project_name") as string)?.trim();
  const custom_slug = (formData.get("slug") as string)?.trim() || null;
  const short_description = (formData.get("short_description") as string)?.trim() || null;
  
  const thumbnail_file = formData.get("thumbnail_file") as File | null;
  
  const project_duration = (formData.get("project_duration") as string)?.trim() || null;
  const live_url = (formData.get("live_url") as string)?.trim() || null;
  const github_url = (formData.get("github_url") as string)?.trim() || null;
  const status = (formData.get("status") as string) || "draft";
  const is_featured_val = formData.get("is_featured") as string;
  const is_featured = is_featured_val === "true" || is_featured_val === "on";
  const seo_title = (formData.get("seo_title") as string)?.trim() || null;
  const seo_description = (formData.get("seo_description") as string)?.trim() || null;
  
  const technology_ids = formData.getAll("technology_ids") as string[];
  const category_ids = formData.getAll("category_ids") as string[];
  const features = formData.getAll("features") as string[];
  const gallery_files = formData.getAll("new_gallery_files") as File[];
  const client_id = (formData.get("client_id") as string) || null;

  if (!project_name) {
    return { error: "Nama proyek wajib diisi." };
  }

  // Use custom slug or generate from project name
  const slug = (custom_slug || project_name)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const supabase = await createClient();

  // Upload thumbnail if provided
  let final_thumbnail_url = null;
  if (thumbnail_file && thumbnail_file.size > 0) {
    const uploaded = await uploadToCloudinary(thumbnail_file, "RinelPortfolio/PublicProjects/Thumbnails");
    if (uploaded) final_thumbnail_url = uploaded;
  }

  // Insert project
  const { data: project, error } = await supabase
    .from("portfolio_projects")
    .insert({
      project_name,
      slug,
      short_description,
      thumbnail_url: final_thumbnail_url,
      features,
      project_duration,
      live_url,
      github_url,
      status,
      is_featured,
      seo_title,
      seo_description,
      client_id,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: "Proyek dengan nama tersebut sudah ada." };
    }
    return { error: "Gagal menambahkan proyek. Silakan coba lagi." };
  }

  // Insert technology relations
  if (technology_ids.length > 0 && project) {
    const techRelations = technology_ids.map((tech_id) => ({
      project_id: project.id,
      technology_id: tech_id,
    }));
    await supabase.from("portfolio_project_technologies").insert(techRelations);
  }

  // Insert category relations
  if (category_ids.length > 0 && project) {
    const catRelations = category_ids.map((cat_id) => ({
      project_id: project.id,
      category_id: cat_id,
    }));
    await supabase.from("portfolio_project_categories").insert(catRelations);
  }

  // Upload and Insert Gallery Images
  if (project) {
    const uploadedGalleryUrls: string[] = [];
    for (const file of gallery_files) {
      if (file && file.size > 0) {
        const url = await uploadToCloudinary(file, "RinelPortfolio/PublicProjects/Gallery");
        if (url) uploadedGalleryUrls.push(url);
      }
    }

    if (uploadedGalleryUrls.length > 0) {
      const galleryRows = uploadedGalleryUrls.map((url, idx) => ({
        project_id: project.id,
        image_url: url,
        sort_order: idx,
      }));
      await supabase.from("portfolio_gallery_images").insert(galleryRows);
    }
  }

  revalidatePath("/admin/portfolio");
  revalidatePath("/admin/portfolio/featured");
  return { success: true, message: "Proyek berhasil ditambahkan." };
}

/** Update project */
export async function updateProject(
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const id = formData.get("id") as string;
  const project_name = (formData.get("project_name") as string)?.trim();
  const custom_slug = (formData.get("slug") as string)?.trim() || null;
  const short_description = (formData.get("short_description") as string)?.trim() || null;
  
  const thumbnail_file = formData.get("thumbnail_file") as File | null;
  const existing_thumbnail_url = formData.get("existing_thumbnail_url") as string | null;
  
  const project_duration = (formData.get("project_duration") as string)?.trim() || null;
  const live_url = (formData.get("live_url") as string)?.trim() || null;
  const github_url = (formData.get("github_url") as string)?.trim() || null;
  const status = (formData.get("status") as string) || "draft";
  const is_featured_val = formData.get("is_featured") as string;
  const is_featured = is_featured_val === "true" || is_featured_val === "on";
  const seo_title = (formData.get("seo_title") as string)?.trim() || null;
  const seo_description = (formData.get("seo_description") as string)?.trim() || null;
  
  const technology_ids = formData.getAll("technology_ids") as string[];
  const category_ids = formData.getAll("category_ids") as string[];
  const features = formData.getAll("features") as string[];
  const existing_gallery_urls = formData.getAll("existing_gallery_urls") as string[];
  const new_gallery_files = formData.getAll("new_gallery_files") as File[];
  const client_id = (formData.get("client_id") as string) || null;

  if (!id || !project_name) {
    return { error: "Data tidak valid." };
  }

  // Use custom slug or generate from project name
  const slug = (custom_slug || project_name)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const supabase = await createClient();

  // Handle Thumbnail Upload if provided
  let final_thumbnail_url = existing_thumbnail_url;
  if (thumbnail_file && thumbnail_file.size > 0) {
    const uploaded = await uploadToCloudinary(thumbnail_file, "RinelPortfolio/PublicProjects/Thumbnails");
    if (uploaded) final_thumbnail_url = uploaded;
  }

  // Update project
  const { error } = await supabase
    .from("portfolio_projects")
    .update({
      project_name,
      slug,
      short_description,
      thumbnail_url: final_thumbnail_url,
      features,
      project_duration,
      live_url,
      github_url,
      status,
      is_featured,
      seo_title,
      seo_description,
      client_id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: "Proyek dengan nama tersebut sudah ada." };
    }
    return { error: "Gagal memperbarui proyek." };
  }

  // Update technology relations: hapus lalu insert ulang
  await supabase
    .from("portfolio_project_technologies")
    .delete()
    .eq("project_id", id);

  if (technology_ids.length > 0) {
    const techRelations = technology_ids.map((tech_id) => ({
      project_id: id,
      technology_id: tech_id,
    }));
    await supabase
      .from("portfolio_project_technologies")
      .insert(techRelations);
  }

  // Update category relations: hapus lalu insert ulang
  await supabase
    .from("portfolio_project_categories")
    .delete()
    .eq("project_id", id);
    
  if (category_ids.length > 0) {
    const catRelations = category_ids.map((cat_id) => ({
      project_id: id,
      category_id: cat_id,
    }));
    await supabase.from("portfolio_project_categories").insert(catRelations);
  }

  // Update gallery images: hapus lalu insert ulang
  await supabase
    .from("portfolio_gallery_images")
    .delete()
    .eq("project_id", id);

  const final_gallery_urls = [...existing_gallery_urls];

  for (const file of new_gallery_files) {
    if (file && file.size > 0) {
      const url = await uploadToCloudinary(file, "RinelPortfolio/PublicProjects/Gallery");
      if (url) final_gallery_urls.push(url);
    }
  }

  const validGalleryUrls = final_gallery_urls.filter((url) => url.trim() !== "");
  if (validGalleryUrls.length > 0) {
    const galleryRows = validGalleryUrls.map((url, idx) => ({
      project_id: id,
      image_url: url.trim(),
      sort_order: idx,
    }));
    await supabase
      .from("portfolio_gallery_images")
      .insert(galleryRows);
  }

  revalidatePath("/admin/portfolio");
  revalidatePath("/admin/portfolio/featured");
  return { success: true, message: "Proyek berhasil diperbarui." };
}

/** Hapus project */
export async function deleteProject(id: string): Promise<ProjectFormState> {
  if (!id) return { error: "ID tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("portfolio_projects")
    .delete()
    .eq("id", id);

  if (error) {
    return { error: "Gagal menghapus proyek." };
  }

  revalidatePath("/admin/portfolio");
  revalidatePath("/admin/portfolio/featured");
  return { success: true, message: "Proyek berhasil dihapus." };
}

/** Toggle featured status */
export async function toggleFeatured(
  id: string,
  is_featured: boolean,
): Promise<ProjectFormState> {
  if (!id) return { error: "ID tidak valid." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("portfolio_projects")
    .update({ is_featured, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return { error: "Gagal mengubah status featured." };
  }

  revalidatePath("/admin/portfolio");
  revalidatePath("/admin/portfolio/featured");
  return {
    success: true,
    message: is_featured
      ? "Proyek ditandai sebagai featured."
      : "Proyek dihapus dari featured.",
  };
}

// ═══════════════════════════════════════════════════════
// PUBLIC ACTIONS
// ═══════════════════════════════════════════════════════

export async function getPublicProjects(): Promise<PortfolioProjectWithRelations[]> {
  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch public portfolio projects:", error);
    return [];
  }

  const projectsWithRelations = await Promise.all(
    (projects ?? []).map(async (project) => {
      const { data: techJunctions } = await supabase
        .from("portfolio_project_technologies")
        .select("technology_id")
        .eq("project_id", project.id);

      let technologies: PortfolioTechnology[] = [];
      if (techJunctions && techJunctions.length > 0) {
        const techIds = techJunctions.map((j) => j.technology_id);
        const { data: techs } = await supabase
          .from("portfolio_technologies")
          .select("*")
          .in("id", techIds);
        technologies = techs ?? [];
      }

      const { data: catJunctions } = await supabase
        .from("portfolio_project_categories")
        .select("category_id")
        .eq("project_id", project.id);

      let categories: PortfolioCategory[] = [];
      if (catJunctions && catJunctions.length > 0) {
        const catIds = catJunctions.map((j) => j.category_id);
        const { data: cats } = await supabase
          .from("portfolio_categories")
          .select("*")
          .in("id", catIds);
        categories = cats ?? [];
      }

      const { data: gallery } = await supabase
        .from("portfolio_gallery_images")
        .select("*")
        .eq("project_id", project.id)
        .order("sort_order", { ascending: true });

      let client = null;
      if (project.client_id) {
        const { data: clientData } = await supabase
          .from("clients")
          .select("id, company_name, logo_url, website")
          .eq("id", project.client_id)
          .maybeSingle();
        client = clientData ?? null;
      }

      return {
        ...project,
        technologies,
        categories,
        gallery_images: gallery ?? [],
        client,
      } as PortfolioProjectWithRelations;
    })
  );

  return projectsWithRelations;
}

export async function getPortfolioProjectBySlug(slug: string): Promise<PortfolioProjectWithRelations | null> {
  if (!slug) return null;
  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !project) return null;

  const { data: techJunctions } = await supabase
    .from("portfolio_project_technologies")
    .select("technology_id")
    .eq("project_id", project.id);

  let technologies: PortfolioTechnology[] = [];
  if (techJunctions && techJunctions.length > 0) {
    const techIds = techJunctions.map((j) => j.technology_id);
    const { data: techs } = await supabase
      .from("portfolio_technologies")
      .select("*")
      .in("id", techIds);
    technologies = techs ?? [];
  }

  const { data: catJunctions } = await supabase
    .from("portfolio_project_categories")
    .select("category_id")
    .eq("project_id", project.id);

  let categories: PortfolioCategory[] = [];
  if (catJunctions && catJunctions.length > 0) {
    const catIds = catJunctions.map((j) => j.category_id);
    const { data: cats } = await supabase
      .from("portfolio_categories")
      .select("*")
      .in("id", catIds);
    categories = cats ?? [];
  }

  const { data: gallery } = await supabase
    .from("portfolio_gallery_images")
    .select("*")
    .eq("project_id", project.id)
    .order("sort_order", { ascending: true });

  let client = null;
  if (project.client_id) {
    const { data: clientData } = await supabase
      .from("clients")
      .select("id, company_name, logo_url, website")
      .eq("id", project.client_id)
      .maybeSingle();
    client = clientData ?? null;
  }

  return {
    ...project,
    technologies,
    categories,
    gallery_images: gallery ?? [],
    client,
  } as PortfolioProjectWithRelations;
}

export async function incrementPortfolioViews(id: string): Promise<void> {
  if (!id) return;
  const supabase = await createClient();
  const { data: project } = await supabase
    .from("portfolio_projects")
    .select("view_count")
    .eq("id", id)
    .maybeSingle();

  if (project) {
    await supabase
      .from("portfolio_projects")
      .update({ view_count: (project.view_count || 0) + 1 })
      .eq("id", id);
  }
}

export async function getRelatedPortfolioProjects(
  currentProjectId: string,
  categoryIds: string[] = [],
  limit: number = 3
): Promise<PortfolioProjectWithRelations[]> {
  const supabase = await createClient();

  let projectIds: string[] = [];

  if (categoryIds.length > 0) {
    const { data: matchingCats } = await supabase
      .from("portfolio_project_categories")
      .select("project_id")
      .in("category_id", categoryIds)
      .neq("project_id", currentProjectId);

    if (matchingCats && matchingCats.length > 0) {
      projectIds = Array.from(new Set(matchingCats.map((m) => m.project_id)));
    }
  }

  let query = supabase
    .from("portfolio_projects")
    .select("*")
    .eq("status", "published")
    .neq("id", currentProjectId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (projectIds.length > 0) {
    query = query.in("id", projectIds);
  }

  const { data: projects } = await query;
  let finalProjects = projects ?? [];

  if (finalProjects.length < limit) {
    const existingIds = [currentProjectId, ...finalProjects.map((p) => p.id)];
    const { data: fallbackProjects } = await supabase
      .from("portfolio_projects")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(limit * 2);

    if (fallbackProjects) {
      const filteredFallback = fallbackProjects.filter(p => !existingIds.includes(p.id));
      finalProjects = [...finalProjects, ...filteredFallback].slice(0, limit);
    }
  }

  return Promise.all(
    finalProjects.slice(0, limit).map(async (project) => {
      const { data: techJunctions } = await supabase
        .from("portfolio_project_technologies")
        .select("technology_id")
        .eq("project_id", project.id);

      let technologies: PortfolioTechnology[] = [];
      if (techJunctions && techJunctions.length > 0) {
        const techIds = techJunctions.map((j) => j.technology_id);
        const { data: techs } = await supabase
          .from("portfolio_technologies")
          .select("*")
          .in("id", techIds);
        technologies = techs ?? [];
      }

      const { data: catJunctions } = await supabase
        .from("portfolio_project_categories")
        .select("category_id")
        .eq("project_id", project.id);

      let categories: PortfolioCategory[] = [];
      if (catJunctions && catJunctions.length > 0) {
        const catIds = catJunctions.map((j) => j.category_id);
        const { data: cats } = await supabase
          .from("portfolio_categories")
          .select("*")
          .in("id", catIds);
        categories = cats ?? [];
      }

      const { data: gallery } = await supabase
        .from("portfolio_gallery_images")
        .select("*")
        .eq("project_id", project.id)
        .order("sort_order", { ascending: true });

      let client = null;
      if (project.client_id) {
        const { data: clientData } = await supabase
          .from("clients")
          .select("id, company_name, logo_url, website")
          .eq("id", project.client_id)
          .maybeSingle();
        client = clientData ?? null;
      }

      return {
        ...project,
        technologies,
        categories,
        gallery_images: gallery ?? [],
        client,
      } as PortfolioProjectWithRelations;
    })
  );
}
