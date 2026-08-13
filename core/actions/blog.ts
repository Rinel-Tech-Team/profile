"use server";

import { createClient } from "@/infrastructure/supabase/server";
import { revalidatePath } from "next/cache";
import type {
  BlogCategory,
  BlogTag,
  BlogPost,
  BlogPostWithRelations,
  BlogCategoryFormState,
  BlogTagFormState,
  BlogPostFormState,
} from "@/core/types/blog";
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

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_categories")
    .select("*")
    .order("name", { ascending: true });
  return error ? [] : (data ?? []);
}

export async function createBlogCategory(
  _prevState: BlogCategoryFormState,
  formData: FormData,
): Promise<BlogCategoryFormState> {
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "Nama kategori wajib diisi." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  const supabase = await createClient();
  const { error } = await supabase.from("blog_categories").insert({ name, slug });

  if (error) {
    if (error.code === "23505") return { error: "Kategori dengan nama tersebut sudah ada." };
    return { error: "Gagal menambahkan kategori." };
  }

  revalidatePath("/admin/blog/categories");
  return { success: true, message: "Kategori berhasil ditambahkan." };
}

export async function updateBlogCategory(
  _prevState: BlogCategoryFormState,
  formData: FormData,
): Promise<BlogCategoryFormState> {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();

  if (!id || !name) return { error: "Data tidak valid." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  const supabase = await createClient();
  const { error } = await supabase.from("blog_categories").update({ name, slug }).eq("id", id);

  if (error) {
    if (error.code === "23505") return { error: "Kategori dengan nama tersebut sudah ada." };
    return { error: "Gagal memperbarui kategori." };
  }

  revalidatePath("/admin/blog/categories");
  return { success: true, message: "Kategori berhasil diperbarui." };
}

export async function deleteBlogCategory(id: string): Promise<BlogCategoryFormState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("blog_categories").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus kategori." };

  revalidatePath("/admin/blog/categories");
  return { success: true, message: "Kategori berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// TAGS
// ═══════════════════════════════════════════════════════

export async function getBlogTags(): Promise<BlogTag[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blog_tags")
    .select("*")
    .order("name", { ascending: true });
  return error ? [] : (data ?? []);
}

export async function createBlogTag(
  _prevState: BlogTagFormState,
  formData: FormData,
): Promise<BlogTagFormState> {
  const name = (formData.get("name") as string)?.trim();
  if (!name) return { error: "Nama tag wajib diisi." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  const supabase = await createClient();
  const { error } = await supabase.from("blog_tags").insert({ name, slug });

  if (error) {
    if (error.code === "23505") return { error: "Tag dengan nama tersebut sudah ada." };
    return { error: "Gagal menambahkan tag." };
  }

  revalidatePath("/admin/blog/tags");
  return { success: true, message: "Tag berhasil ditambahkan." };
}

export async function updateBlogTag(
  _prevState: BlogTagFormState,
  formData: FormData,
): Promise<BlogTagFormState> {
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string)?.trim();

  if (!id || !name) return { error: "Data tidak valid." };

  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
  const supabase = await createClient();
  const { error } = await supabase.from("blog_tags").update({ name, slug }).eq("id", id);

  if (error) {
    if (error.code === "23505") return { error: "Tag dengan nama tersebut sudah ada." };
    return { error: "Gagal memperbarui tag." };
  }

  revalidatePath("/admin/blog/tags");
  return { success: true, message: "Tag berhasil diperbarui." };
}

export async function deleteBlogTag(id: string): Promise<BlogTagFormState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("blog_tags").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus tag." };

  revalidatePath("/admin/blog/tags");
  return { success: true, message: "Tag berhasil dihapus." };
}

// ═══════════════════════════════════════════════════════
// POSTS
// ═══════════════════════════════════════════════════════

export async function getBlogPosts(statusFilter?: "draft" | "published" | "scheduled"): Promise<BlogPostWithRelations[]> {
  const supabase = await createClient();

  let query = supabase
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }

  const { data: posts, error } = await query;
  if (error) {
    console.error("Failed to fetch blog posts:", error);
    return [];
  }

  const postsWithRelations = await Promise.all(
    (posts ?? []).map(async (post) => {
      const { data: tagJunctions } = await supabase
        .from("blog_post_tags")
        .select("tag_id")
        .eq("post_id", post.id);

      let tags: BlogTag[] = [];
      if (tagJunctions && tagJunctions.length > 0) {
        const tagIds = tagJunctions.map((j) => j.tag_id);
        const { data: tagsData } = await supabase
          .from("blog_tags")
          .select("*")
          .in("id", tagIds);
        tags = tagsData ?? [];
      }

      const { data: catJunctions } = await supabase
        .from("blog_post_categories")
        .select("category_id")
        .eq("post_id", post.id);

      let categories: BlogCategory[] = [];
      if (catJunctions && catJunctions.length > 0) {
        const catIds = catJunctions.map((j) => j.category_id);
        const { data: catsData } = await supabase
          .from("blog_categories")
          .select("*")
          .in("id", catIds);
        categories = catsData ?? [];
      }

      return {
        ...post,
        tags,
        categories,
      } as BlogPostWithRelations;
    })
  );

  return postsWithRelations;
}

export async function createBlogPost(
  _prevState: BlogPostFormState,
  formData: FormData,
): Promise<BlogPostFormState> {
  const title = (formData.get("title") as string)?.trim();
  const custom_slug = (formData.get("slug") as string)?.trim() || null;
  const excerpt = (formData.get("excerpt") as string)?.trim() || null;
  const content = (formData.get("content") as string)?.trim() || null;
  const author_name = (formData.get("author_name") as string)?.trim() || "Rinel Tech Team";
  const status = (formData.get("status") as string) || "draft";
  const seo_title = (formData.get("seo_title") as string)?.trim() || null;
  const seo_description = (formData.get("seo_description") as string)?.trim() || null;
  
  const tag_ids = formData.getAll("tag_ids") as string[];
  const category_ids = formData.getAll("category_ids") as string[];
  const featured_image = formData.get("featured_image") as File | null;
  
  if (!title) return { error: "Judul artikel wajib diisi." };

  const slug = (custom_slug || title).toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

  let featured_image_url = null;
  if (featured_image && featured_image.size > 0) {
    const uploaded = await uploadToCloudinary(featured_image, "RinelPortfolio/Blog/Featured");
    if (uploaded) featured_image_url = uploaded;
  }

  const supabase = await createClient();
  const { data: post, error } = await supabase
    .from("blog_posts")
    .insert({
      title,
      slug,
      excerpt,
      content,
      featured_image_url,
      author_name,
      status,
      seo_title,
      seo_description,
      publish_date: status === "published" ? new Date().toISOString() : null
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") return { error: "Artikel dengan judul/slug tersebut sudah ada." };
    return { error: "Gagal membuat artikel." };
  }

  if (tag_ids.length > 0 && post) {
    const tagRelations = tag_ids.map(tag_id => ({
      post_id: post.id,
      tag_id: tag_id,
    }));
    await supabase.from("blog_post_tags").insert(tagRelations);
  }

  if (category_ids.length > 0 && post) {
    const catRelations = category_ids.map(cat_id => ({
      post_id: post.id,
      category_id: cat_id,
    }));
    await supabase.from("blog_post_categories").insert(catRelations);
  }

  revalidatePath("/admin/blog");
  revalidatePath("/admin/blog/drafts");
  return { success: true, message: "Artikel berhasil dibuat." };
}

export async function updateBlogPost(
  _prevState: BlogPostFormState,
  formData: FormData,
): Promise<BlogPostFormState> {
  const id = formData.get("id") as string;
  const title = (formData.get("title") as string)?.trim();
  const custom_slug = (formData.get("slug") as string)?.trim() || null;
  const excerpt = (formData.get("excerpt") as string)?.trim() || null;
  const content = (formData.get("content") as string)?.trim() || null;
  const author_name = (formData.get("author_name") as string)?.trim() || "Rinel Tech Team";
  const status = (formData.get("status") as string) || "draft";
  const seo_title = (formData.get("seo_title") as string)?.trim() || null;
  const seo_description = (formData.get("seo_description") as string)?.trim() || null;
  const existing_image_url = formData.get("existing_image_url") as string | null;
  
  const tag_ids = formData.getAll("tag_ids") as string[];
  const category_ids = formData.getAll("category_ids") as string[];
  const featured_image = formData.get("featured_image") as File | null;

  if (!id || !title) return { error: "Data tidak valid." };

  const slug = (custom_slug || title).toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

  let featured_image_url = existing_image_url;
  if (featured_image && featured_image.size > 0) {
    const uploaded = await uploadToCloudinary(featured_image, "RinelPortfolio/Blog/Featured");
    if (uploaded) featured_image_url = uploaded;
  }

  const supabase = await createClient();
  
  // Get current status to see if publish_date needs to be set
  const { data: currentPost } = await supabase.from("blog_posts").select("status, publish_date").eq("id", id).single();
  
  let publish_date = currentPost?.publish_date;
  if (currentPost?.status !== "published" && status === "published") {
    publish_date = new Date().toISOString(); // just published
  }

  const { error } = await supabase
    .from("blog_posts")
    .update({
      title,
      slug,
      excerpt,
      content,
      featured_image_url,
      author_name,
      status,
      seo_title,
      seo_description,
      publish_date,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") return { error: "Artikel dengan judul/slug tersebut sudah ada." };
    return { error: "Gagal memperbarui artikel." };
  }

  await supabase.from("blog_post_tags").delete().eq("post_id", id);
  if (tag_ids.length > 0) {
    const tagRelations = tag_ids.map(tag_id => ({ post_id: id, tag_id: tag_id }));
    await supabase.from("blog_post_tags").insert(tagRelations);
  }

  await supabase.from("blog_post_categories").delete().eq("post_id", id);
  if (category_ids.length > 0) {
    const catRelations = category_ids.map(cat_id => ({ post_id: id, category_id: cat_id }));
    await supabase.from("blog_post_categories").insert(catRelations);
  }

  revalidatePath("/admin/blog");
  revalidatePath("/admin/blog/drafts");
  return { success: true, message: "Artikel berhasil diperbarui." };
}

export async function deleteBlogPost(id: string): Promise<BlogPostFormState> {
  if (!id) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) return { error: "Gagal menghapus artikel." };

  revalidatePath("/admin/blog");
  revalidatePath("/admin/blog/drafts");
  return { success: true, message: "Artikel berhasil dihapus." };
}

// Handler for rich text editor inline image uploads
export async function uploadBlogImage(formData: FormData): Promise<{ url?: string; error?: string }> {
  const file = formData.get("file") as File;
  if (!file || file.size === 0) return { error: "Tidak ada file." };
  try {
    const url = await uploadToCloudinary(file, "RinelPortfolio/Blog/Content");
    if (url) return { url };
    return { error: "Gagal mengunggah." };
  } catch (e) {
    return { error: "Terjadi kesalahan server." };
  }
}

// ═══════════════════════════════════════════════════════
// PUBLIC ACTIONS
// ═══════════════════════════════════════════════════════

export async function getPublicBlogPosts(): Promise<BlogPostWithRelations[]> {
  const supabase = await createClient();

  const { data: posts, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch public blog posts:", error);
    return [];
  }

  const postsWithRelations = await Promise.all(
    (posts ?? []).map(async (post) => {
      const { data: tagJunctions } = await supabase
        .from("blog_post_tags")
        .select("tag_id")
        .eq("post_id", post.id);

      let tags: BlogTag[] = [];
      if (tagJunctions && tagJunctions.length > 0) {
        const tagIds = tagJunctions.map((j) => j.tag_id);
        const { data: tagsData } = await supabase
          .from("blog_tags")
          .select("*")
          .in("id", tagIds);
        tags = tagsData ?? [];
      }

      const { data: catJunctions } = await supabase
        .from("blog_post_categories")
        .select("category_id")
        .eq("post_id", post.id);

      let categories: BlogCategory[] = [];
      if (catJunctions && catJunctions.length > 0) {
        const catIds = catJunctions.map((j) => j.category_id);
        const { data: catsData } = await supabase
          .from("blog_categories")
          .select("*")
          .in("id", catIds);
        categories = catsData ?? [];
      }

      return {
        ...post,
        tags,
        categories,
      } as BlogPostWithRelations;
    })
  );

  return postsWithRelations;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostWithRelations | null> {
  if (!slug) return null;
  const supabase = await createClient();

  const { data: post, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !post) return null;

  const { data: tagJunctions } = await supabase
    .from("blog_post_tags")
    .select("tag_id")
    .eq("post_id", post.id);

  let tags: BlogTag[] = [];
  if (tagJunctions && tagJunctions.length > 0) {
    const tagIds = tagJunctions.map((j) => j.tag_id);
    const { data: tagsData } = await supabase
      .from("blog_tags")
      .select("*")
      .in("id", tagIds);
    tags = tagsData ?? [];
  }

  const { data: catJunctions } = await supabase
    .from("blog_post_categories")
    .select("category_id")
    .eq("post_id", post.id);

  let categories: BlogCategory[] = [];
  if (catJunctions && catJunctions.length > 0) {
    const catIds = catJunctions.map((j) => j.category_id);
    const { data: catsData } = await supabase
      .from("blog_categories")
      .select("*")
      .in("id", catIds);
    categories = catsData ?? [];
  }

  return {
    ...post,
    tags,
    categories,
  } as BlogPostWithRelations;
}

export async function incrementBlogPostViews(id: string): Promise<void> {
  if (!id) return;
  const supabase = await createClient();
  const { data: post } = await supabase.from("blog_posts").select("view_count").eq("id", id).single();
  if (post) {
    await supabase.from("blog_posts").update({ view_count: (post.view_count || 0) + 1 }).eq("id", id);
  }
}

export async function getRelatedBlogPosts(
  currentPostId: string,
  categoryIds: string[] = [],
  limit: number = 3
): Promise<BlogPostWithRelations[]> {
  const supabase = await createClient();

  let postIds: string[] = [];

  if (categoryIds.length > 0) {
    const { data: matchingCats } = await supabase
      .from("blog_post_categories")
      .select("post_id")
      .in("category_id", categoryIds)
      .neq("post_id", currentPostId);

    if (matchingCats && matchingCats.length > 0) {
      postIds = Array.from(new Set(matchingCats.map((m) => m.post_id)));
    }
  }

  let query = supabase
    .from("blog_posts")
    .select("*")
    .eq("status", "published")
    .neq("id", currentPostId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (postIds.length > 0) {
    query = query.in("id", postIds);
  }

  const { data: posts } = await query;
  let finalPosts = posts ?? [];

  if (finalPosts.length < limit) {
    const existingIds = [currentPostId, ...finalPosts.map((p) => p.id)];
    const { data: fallbackPosts } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(limit * 2);

    if (fallbackPosts) {
      const filteredFallback = fallbackPosts.filter(p => !existingIds.includes(p.id));
      finalPosts = [...finalPosts, ...filteredFallback].slice(0, limit);
    }
  }

  return Promise.all(
    finalPosts.slice(0, limit).map(async (post) => {
      const { data: tagJunctions } = await supabase
        .from("blog_post_tags")
        .select("tag_id")
        .eq("post_id", post.id);

      let tags: BlogTag[] = [];
      if (tagJunctions && tagJunctions.length > 0) {
        const tagIds = tagJunctions.map((j) => j.tag_id);
        const { data: tagsData } = await supabase
          .from("blog_tags")
          .select("*")
          .in("id", tagIds);
        tags = tagsData ?? [];
      }

      const { data: catJunctions } = await supabase
        .from("blog_post_categories")
        .select("category_id")
        .eq("post_id", post.id);

      let categories: BlogCategory[] = [];
      if (catJunctions && catJunctions.length > 0) {
        const catIds = catJunctions.map((j) => j.category_id);
        const { data: catsData } = await supabase
          .from("blog_categories")
          .select("*")
          .in("id", catIds);
        categories = catsData ?? [];
      }

      return {
        ...post,
        tags,
        categories,
      } as BlogPostWithRelations;
    })
  );
}

