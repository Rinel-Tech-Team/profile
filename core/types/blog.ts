// ─── Domain Layer: Blog Types ───

export type BlogCategory = {
  id: string;
  name: string;
  slug: string;
  created_at?: string;
};

export type BlogTag = {
  id: string;
  name: string;
  slug: string;
  created_at?: string;
};

export type BlogPostStatus = "draft" | "published" | "scheduled";

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  featured_image_url: string | null;
  author_name: string;
  publish_date: string | null;
  status: BlogPostStatus;
  seo_title: string | null;
  seo_description: string | null;
  seo_og_image: string | null;
  seo_canonical: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
};

export type BlogPostWithRelations = BlogPost & {
  categories: BlogCategory[];
  tags: BlogTag[];
};

export type BlogFormState = {
  success?: boolean;
  error?: string;
  message?: string;
};

export type BlogCategoryFormState = BlogFormState;
export type BlogTagFormState = BlogFormState;
export type BlogPostFormState = BlogFormState;
