import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getRelatedBlogPosts } from "@/core/actions/blog";
import { getHomeSettings } from "@/core/actions/home";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";
import { PublicBlogDetailClient } from "@/components/landing/blog/public-blog-detail-client";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Artikel Tidak Ditemukan | Rinel Tech Nusantara",
      description: "Artikel yang Anda cari tidak ditemukan.",
    };
  }

  const title = post.seo_title || `${post.title} | Rinel Tech Nusantara`;
  const description = post.seo_description || post.excerpt || `Baca artikel "${post.title}" di blog Rinel Tech Nusantara.`;
  const ogImage = post.seo_og_image || post.featured_image_url || "/images/logo-2-remove-background.png";

  return {
    title,
    description,
    keywords: [
      post.title,
      ...(post.categories?.map((c) => c.name) || []),
      ...(post.tags?.map((t) => t.name) || []),
      "Rinel Tech Nusantara",
      "Blog IT"
    ],
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: post.publish_date || post.created_at,
      authors: [post.author_name || "Rinel Tech Team"],
      images: [
        {
          url: ogImage,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    alternates: {
      canonical: post.seo_canonical || undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const categoryIds = post.categories?.map((c) => c.id) || [];
  const [settings, relatedPosts] = await Promise.all([
    getHomeSettings("published"),
    getRelatedBlogPosts(post.id, categoryIds, 3),
  ]);

  // JSON-LD Structured Data for Article / News SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || post.seo_description || "",
    image: post.featured_image_url ? [post.featured_image_url] : [],
    datePublished: post.publish_date || post.created_at,
    dateModified: post.updated_at || post.created_at,
    author: {
      "@type": "Person",
      name: post.author_name || "Rinel Tech Team",
    },
    publisher: {
      "@type": "Organization",
      name: "Rinel Tech Nusantara",
      logo: {
        "@type": "ImageObject",
        url: "https://rineltech.com/images/logo-2-remove-background.png",
      },
    },
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans relative overflow-x-hidden flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* JSON-LD Structured Data Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <PublicHeader activePage="blogs" />

      {/* Main Detail Content */}
      <main className="relative z-10 pt-24 pb-16 flex-1 bg-white">
        <PublicBlogDetailClient post={post} relatedPosts={relatedPosts} />
      </main>

      {/* Footer */}
      <PublicFooter settings={settings} />
    </div>
  );
}
