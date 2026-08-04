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

/** Ambil semua projects (dengan relasi category) */
export async function getProjects(): Promise<PortfolioProjectWithRelations[]> {
  const supabase = await createClient();

  // Ambil projects + category
  const { data: projects, error } = await supabase
    .from("portfolio_projects")
    .select(`
      *,
      category:portfolio_categories(*)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch projects:", error);
    return [];
  }

  // Untuk setiap project, ambil technologies via junction table
  const projectsWithTech = await Promise.all(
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

      // Ambil gallery images
      const { data: gallery } = await supabase
        .from("portfolio_gallery_images")
        .select("*")
        .eq("project_id", project.id)
        .order("sort_order", { ascending: true });

      return {
        ...project,
        technologies,
        gallery_images: gallery ?? [],
      } as PortfolioProjectWithRelations;
    }),
  );

  return projectsWithTech;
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
  const short_description = (formData.get("short_description") as string)?.trim() || null;
  const thumbnail_url = (formData.get("thumbnail_url") as string)?.trim() || null;
  const category_id = (formData.get("category_id") as string) || null;
  const project_duration = (formData.get("project_duration") as string)?.trim() || null;
  const live_url = (formData.get("live_url") as string)?.trim() || null;
  const github_url = (formData.get("github_url") as string)?.trim() || null;
  const status = (formData.get("status") as string) || "draft";
  const is_featured = formData.get("is_featured") === "true";
  const seo_title = (formData.get("seo_title") as string)?.trim() || null;
  const seo_description = (formData.get("seo_description") as string)?.trim() || null;
  const technology_ids = formData.getAll("technology_ids") as string[];

  if (!project_name) {
    return { error: "Nama proyek wajib diisi." };
  }

  // Generate slug
  const slug = project_name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const supabase = await createClient();

  // Insert project
  const { data: project, error } = await supabase
    .from("portfolio_projects")
    .insert({
      project_name,
      slug,
      short_description,
      thumbnail_url,
      category_id: category_id || null,
      project_duration,
      live_url,
      github_url,
      status,
      is_featured,
      seo_title,
      seo_description,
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

    await supabase
      .from("portfolio_project_technologies")
      .insert(techRelations);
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
  const short_description = (formData.get("short_description") as string)?.trim() || null;
  const thumbnail_url = (formData.get("thumbnail_url") as string)?.trim() || null;
  const category_id = (formData.get("category_id") as string) || null;
  const project_duration = (formData.get("project_duration") as string)?.trim() || null;
  const live_url = (formData.get("live_url") as string)?.trim() || null;
  const github_url = (formData.get("github_url") as string)?.trim() || null;
  const status = (formData.get("status") as string) || "draft";
  const is_featured = formData.get("is_featured") === "true";
  const seo_title = (formData.get("seo_title") as string)?.trim() || null;
  const seo_description = (formData.get("seo_description") as string)?.trim() || null;
  const technology_ids = formData.getAll("technology_ids") as string[];

  if (!id || !project_name) {
    return { error: "Data tidak valid." };
  }

  const slug = project_name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const supabase = await createClient();

  // Update project
  const { error } = await supabase
    .from("portfolio_projects")
    .update({
      project_name,
      slug,
      short_description,
      thumbnail_url,
      category_id: category_id || null,
      project_duration,
      live_url,
      github_url,
      status,
      is_featured,
      seo_title,
      seo_description,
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
