"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import type { BlogPostWithRelations, BlogCategory, BlogTag } from "@/core/types/blog";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import {
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  BookOpen
} from "lucide-react";

interface PublicBlogClientProps {
  posts: BlogPostWithRelations[];
  categories: BlogCategory[];
  tags: BlogTag[];
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "Oct 20, 2024";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch (e) {
    return "Oct 20, 2024";
  }
}

export function PublicBlogClient({ posts, categories }: PublicBlogClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 4;

  // Most Read Posts (Top 3 by view_count)
  const mostReadPosts = useMemo(() => {
    return [...posts]
      .sort((a, b) => (b.view_count || 0) - (a.view_count || 0))
      .slice(0, 3);
  }, [posts]);

  // Featured Post (Top / Latest post)
  const featuredPost = useMemo(() => {
    if (posts.length === 0) return null;
    return posts[0];
  }, [posts]);

  // Filtered Posts list
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.excerpt?.toLowerCase().includes(query) ||
        post.categories?.some((c) => c.name.toLowerCase().includes(query));

      const matchesCategory =
        selectedCategory === "all" ||
        post.categories?.some((c) => c.slug === selectedCategory || c.id === selectedCategory);

      return matchesSearch && matchesCategory;
    });
  }, [posts, searchQuery, selectedCategory]);

  // Grid Posts excluding featured post if no search/filter active
  const gridPostsSource = useMemo(() => {
    if (!searchQuery && selectedCategory === "all" && featuredPost) {
      return filteredPosts.filter((p) => p.id !== featuredPost.id);
    }
    return filteredPosts;
  }, [filteredPosts, featuredPost, searchQuery, selectedCategory]);

  // Pagination logic
  const totalPages = Math.max(1, Math.ceil(gridPostsSource.length / postsPerPage));
  const currentGridPosts = useMemo(() => {
    const startIndex = (currentPage - 1) * postsPerPage;
    return gridPostsSource.slice(startIndex, startIndex + postsPerPage);
  }, [gridPostsSource, currentPage, postsPerPage]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: posts.length };
    categories.forEach((cat) => {
      counts[cat.slug] = posts.filter((p) =>
        p.categories?.some((c) => c.slug === cat.slug)
      ).length;
    });
    return counts;
  }, [posts, categories]);

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-10 text-slate-900 bg-white font-sans selection:bg-blue-600 selection:text-white">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">

        {/* ─── MAIN CONTENT COLUMN (LEFT ~ 8/12) ─── */}
        <div className="lg:col-span-8 space-y-10">

          {/* 1. TOP FEATURED HERO ARTICLE */}
          {featuredPost && !searchQuery && selectedCategory === "all" && (
            <ScrollReveal variant="fade-up" delay={50} reAnimate={false}>
              <div className="group">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-center">

                  {/* Image Card */}
                  <Link
                    href={`/blogs/${featuredPost.slug}`}
                    className="md:col-span-6 block relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 shadow-sm"
                  >
                    {featuredPost.featured_image_url ? (
                      <img
                        src={featuredPost.featured_image_url}
                        alt={featuredPost.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
                        <BookOpen size={48} />
                      </div>
                    )}
                  </Link>

                  {/* Article Details Right */}
                  <div className="md:col-span-6 space-y-3.5">
                    {/* Category Tag + Date */}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-extrabold text-blue-600 uppercase tracking-wider">
                        {featuredPost.categories && featuredPost.categories.length > 0
                          ? featuredPost.categories[0].name
                          : "TECH INSIGHTS"}
                      </span>
                      <span className="text-slate-400 font-medium">•</span>
                      <span className="text-slate-400 font-medium">
                        {formatDate(featuredPost.publish_date || featuredPost.created_at)}
                      </span>
                    </div>

                    {/* Title */}
                    <Link href={`/blogs/${featuredPost.slug}`} className="block">
                      <h2 className="text-2xl lg:text-3xl font-extrabold text-slate-900 hover:text-blue-600 transition-colors leading-snug line-clamp-3">
                        {featuredPost.title}
                      </h2>
                    </Link>

                    {/* Excerpt */}
                    <p className="text-slate-600 text-sm leading-relaxed font-normal line-clamp-3">
                      {featuredPost.excerpt ||
                        "Learn the strategies we use at Rinel Tech to ensure dashboards and data-heavy interfaces remain responsive and performant."}
                    </p>

                    {/* CTA Link */}
                    <div className="pt-2">
                      <Link
                        href={`/blogs/${featuredPost.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-600 hover:text-blue-700 uppercase tracking-wider group/link cursor-pointer"
                      >
                        <span>READ ARTICLE</span>
                        <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>

                </div>
              </div>
            </ScrollReveal>
          )}

          {/* Divider */}
          <div className="border-t border-slate-200/80 my-8" />

          {/* 2. ARTICLES 2-COLUMN GRID */}
          {currentGridPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {currentGridPosts.map((post, idx) => (
                <ScrollReveal key={post.id} variant="fade-up" delay={100 + (idx % 2) * 80} reAnimate={false}>
                  <div className="group flex flex-col justify-between h-full space-y-4">

                    <div>
                      {/* Thumbnail Cover */}
                      <Link
                        href={`/blogs/${post.slug}`}
                        className="block relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 shadow-sm mb-4"
                      >
                        {post.featured_image_url ? (
                          <img
                            src={post.featured_image_url}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-50">
                            <BookOpen size={36} />
                          </div>
                        )}
                      </Link>

                      {/* Category Tag */}
                      <div className="mb-1.5">
                        <span className="font-extrabold text-xs text-blue-600 uppercase tracking-wider">
                          {post.categories && post.categories.length > 0
                            ? post.categories[0].name
                            : "TECH INSIGHTS"}
                        </span>
                      </div>

                      {/* Title */}
                      <Link href={`/blogs/${post.slug}`} className="block">
                        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                          {post.title}
                        </h3>
                      </Link>

                      {/* Excerpt */}
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal line-clamp-3 mt-2">
                        {post.excerpt || "Klik untuk membaca selengkapnya ulasan artikel menarik ini..."}
                      </p>
                    </div>

                    {/* Date at Bottom Left */}
                    <div className="pt-2">
                      <span className="text-slate-400 text-xs font-medium">
                        {formatDate(post.publish_date || post.created_at)}
                      </span>
                    </div>

                  </div>
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
              <p className="font-bold text-base text-slate-700">No articles found.</p>
              <p className="text-xs text-slate-500 mt-1">Try a different search keyword or select a different category.</p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                  setCurrentPage(1);
                }}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-xs cursor-pointer hover:bg-blue-700 transition-colors"
              >
                Reset Filter
              </button>
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-slate-200/80 my-8" />

          {/* 3. PAGINATION COMPONENT */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous Page"
              >
                <ChevronLeft size={16} />
              </button>

              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                const isActive = pageNum === currentPage;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-9 h-9 rounded-lg text-xs font-extrabold flex items-center justify-center transition-all ${isActive
                        ? "bg-blue-900 text-white shadow-sm"
                        : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Next Page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

        </div>

        {/* ─── SIDEBAR COLUMN (RIGHT ~ 4/12) ─── */}
        <div className="lg:col-span-4 space-y-8">

          {/* WIDGET 1: SEARCH */}
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-slate-900">Search</h3>
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search articles..."
                className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          {/* WIDGET 2: MOST READ */}
          {mostReadPosts.length > 0 && (
            <div className="space-y-4 pt-2">
              <h3 className="text-base font-extrabold text-slate-900">Most Read</h3>
              <div className="space-y-4">
                {mostReadPosts.map((post, idx) => (
                  <div key={post.id} className="flex items-center gap-3 group">
                    {/* Number */}
                    <span className="text-2xl font-black text-slate-300 w-5 shrink-0 text-center">
                      {idx + 1}
                    </span>

                    {/* Title */}
                    <Link
                      href={`/blogs/${post.slug}`}
                      className="flex-1 font-bold text-xs sm:text-sm text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug"
                    >
                      {post.title}
                    </Link>

                    {/* Small Image Thumbnail */}
                    <Link
                      href={`/blogs/${post.slug}`}
                      className="w-16 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-100 shadow-xs block"
                    >
                      {post.featured_image_url ? (
                        <img
                          src={post.featured_image_url}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                          <BookOpen size={16} />
                        </div>
                      )}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WIDGET 3: SECTIONS / CATEGORIES */}
          <div className="space-y-4 pt-2">
            <h3 className="text-base font-extrabold text-slate-900">Sections</h3>
            <div className="space-y-1">

              {/* All Posts item */}
              <button
                onClick={() => handleCategorySelect("all")}
                className={`w-full flex items-center justify-between py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${selectedCategory === "all" ? "text-blue-600" : "text-slate-700 hover:text-blue-600"
                  }`}
              >
                <span>All Posts</span>
                <span className="bg-slate-100 border border-slate-200/80 text-slate-600 text-[11px] font-bold px-2 py-0.5 rounded-md">
                  {posts.length}
                </span>
              </button>

              {/* Dynamic Categories */}
              {categories.map((cat) => {
                const count = categoryCounts[cat.slug] || 0;
                const isSelected = selectedCategory === cat.slug || selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`w-full flex items-center justify-between py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${isSelected ? "text-blue-600" : "text-slate-700 hover:text-blue-600"
                      }`}
                  >
                    <span className="truncate pr-2">{cat.name}</span>
                    <span className="bg-slate-100 border border-slate-200/80 text-slate-600 text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0">
                      {count}
                    </span>
                  </button>
                );
              })}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
