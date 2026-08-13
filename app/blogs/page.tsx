import React from "react";
import type { Metadata } from "next";
import { getHomeSettings } from "@/core/actions/home";
import { getPublicBlogPosts, getBlogCategories, getBlogTags } from "@/core/actions/blog";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";
import { PublicBlogClient } from "@/components/landing/blog/public-blog-client";

export const metadata: Metadata = {
  title: "Blogs & Insights | Rinel Tech Nusantara",
  description: "Dapatkan wawasan teknologi terbaru, artikel pengembangan perangkat lunak, studi kasus arsitektur cloud, dan tren transformasi digital dari tim ahli Rinel Tech Nusantara.",
  keywords: [
    "Blog Teknologi",
    "Rinel Tech Nusantara",
    "Software Engineering",
    "Web Development Indonesia",
    "Cloud & DevOps",
    "Transformasi Digital",
    "IT Consultant"
  ],
  openGraph: {
    title: "Blogs & Insights | Rinel Tech Nusantara",
    description: "Artikel wawasan teknologi dan tren transformasi digital terbaru dari tim ahli Rinel Tech Nusantara.",
    type: "website",
    siteName: "Rinel Tech Nusantara",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blogs & Insights | Rinel Tech Nusantara",
    description: "Artikel wawasan teknologi dan tren transformasi digital terbaru dari tim ahli Rinel Tech Nusantara.",
  },
};

export default async function BlogsPublicPage() {
  const [settings, posts, categories, tags] = await Promise.all([
    getHomeSettings("published"),
    getPublicBlogPosts(),
    getBlogCategories(),
    getBlogTags(),
  ]);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans relative overflow-x-hidden flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* Header */}
      <PublicHeader activePage="blogs" />

      {/* Main Public Blogs Content */}
      <main className="relative z-10 pt-24 pb-16 flex-1 bg-white">
        <PublicBlogClient posts={posts} categories={categories} tags={tags} />
      </main>

      {/* Footer */}
      <PublicFooter settings={settings} />
    </div>
  );
}
