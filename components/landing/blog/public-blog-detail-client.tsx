"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import type { BlogPostWithRelations } from "@/core/types/blog";
import { incrementBlogPostViews } from "@/core/actions/blog";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { toast } from "sonner";
import {
  Calendar,
  Eye,
  ArrowLeft,
  Share2,
  Copy,
  Check,
  Tag,
  BookOpen,
  ChevronRight
} from "lucide-react";

interface PublicBlogDetailClientProps {
  post: BlogPostWithRelations;
  relatedPosts: BlogPostWithRelations[];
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

export function PublicBlogDetailClient({ post, relatedPosts }: PublicBlogDetailClientProps) {
  const [copied, setCopied] = useState(false);
  const [currentViewCount, setCurrentViewCount] = useState<number>(post.view_count || 0);
  const [pageUrl, setPageUrl] = useState("");
  const hasIncrementedRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setPageUrl(window.location.href);
    }
  }, []);

  // 24-Hour Session Deduplication View Count Incrementation
  useEffect(() => {
    if (!post?.id || hasIncrementedRef.current) return;

    const storageKey = `rinel_blog_view_${post.id}`;
    const lastViewedTimestamp = localStorage.getItem(storageKey);
    const now = Date.now();
    const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

    let shouldIncrement = false;

    if (!lastViewedTimestamp) {
      shouldIncrement = true;
    } else {
      const parsedTime = parseInt(lastViewedTimestamp, 10);
      if (isNaN(parsedTime) || now - parsedTime > TWENTY_FOUR_HOURS_MS) {
        shouldIncrement = true;
      }
    }

    if (shouldIncrement) {
      hasIncrementedRef.current = true;
      localStorage.setItem(storageKey, now.toString());
      // Increment view count in database by exactly 1
      incrementBlogPostViews(post.id).catch((err) =>
        console.error("Failed to increment views:", err)
      );
      setCurrentViewCount((prev) => prev + 1);
    }
  }, [post?.id]);

  const handleCopyLink = () => {
    const urlToCopy = pageUrl || (typeof window !== "undefined" ? window.location.href : "");
    if (navigator.clipboard && urlToCopy) {
      navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      toast.success("Tautan artikel berhasil disalin!");
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const shareWa = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${post.title} - ${pageUrl}`)}`;
  const shareTwitter = `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(pageUrl)}`;
  const shareLinkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`;

  return (
    <div className="w-full max-w-4xl mx-auto px-6 lg:px-8 py-10 text-slate-900 bg-white font-sans selection:bg-blue-600 selection:text-white space-y-10">
      
      {/* BREADCRUMB BACK LINK */}
      <ScrollReveal variant="fade-right" delay={50} reAnimate={false}>
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors group cursor-pointer"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Kembali ke Blogs</span>
        </Link>
      </ScrollReveal>

      {/* ARTICLE HERO HEADER */}
      <ScrollReveal variant="fade-down" delay={100} reAnimate={false}>
        <div className="space-y-4">
          
          {/* Category Tag */}
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xs text-blue-600 uppercase tracking-wider">
              {post.categories && post.categories.length > 0
                ? post.categories[0].name
                : "TECH INSIGHTS"}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
            {post.title}
          </h1>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-normal border-l-4 border-blue-600 pl-4 py-1 italic bg-slate-50 rounded-r-xl">
              {post.excerpt}
            </p>
          )}

          {/* Meta Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-b border-slate-200 py-4 text-xs sm:text-sm text-slate-500">
            {/* Author Info */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                {(post.author_name || "R").charAt(0)}
              </div>
              <div>
                <p className="text-slate-900 font-bold">{post.author_name || "Rinel Tech Team"}</p>
                <p className="text-slate-500 text-xs">Technical Author</p>
              </div>
            </div>

            {/* Date & Views */}
            <div className="flex items-center gap-5">
              <span className="flex items-center gap-1.5 text-slate-500 font-medium">
                <Calendar size={15} className="text-slate-400" />
                {formatDate(post.publish_date || post.created_at)}
              </span>
              <span className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full text-xs font-bold text-slate-700">
                <Eye size={14} className="text-blue-600" />
                {currentViewCount} Views
              </span>
            </div>
          </div>

        </div>
      </ScrollReveal>

      {/* FEATURED IMAGE */}
      {post.featured_image_url && (
        <ScrollReveal variant="zoom-in" delay={150} reAnimate={false}>
          <div className="relative rounded-2xl overflow-hidden border border-slate-100 shadow-sm aspect-[16/9] bg-slate-50">
            <img
              src={post.featured_image_url}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        </ScrollReveal>
      )}

      {/* HTML ARTICLE CONTENT */}
      <ScrollReveal variant="fade-up" delay={200} reAnimate={false}>
        <div className="bg-white space-y-8">
          <div
            className="prose prose-slate prose-lg max-w-none text-slate-700 font-sans leading-relaxed
              prose-headings:font-extrabold prose-headings:text-slate-900 prose-headings:tracking-tight
              prose-h2:text-2xl prose-h2:border-b prose-h2:border-slate-200 prose-h2:pb-3 prose-h2:mt-10
              prose-h3:text-xl prose-h3:text-blue-600
              prose-a:text-blue-600 prose-a:underline hover:prose-a:text-blue-700
              prose-blockquote:border-l-4 prose-blockquote:border-blue-600 prose-blockquote:bg-slate-50 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-xl prose-blockquote:text-slate-700 prose-blockquote:not-italic
              prose-code:text-blue-700 prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-mono prose-code:text-sm
              prose-pre:bg-slate-900 prose-pre:text-slate-100 prose-pre:rounded-2xl prose-pre:p-4 prose-pre:shadow-sm
              prose-img:rounded-2xl prose-img:shadow-sm prose-img:border prose-img:border-slate-100 prose-img:mx-auto"
            dangerouslySetInnerHTML={{
              __html: post.content || "<p className='text-slate-400 italic'>Tidak ada isi artikel.</p>",
            }}
          />

          {/* Tags List */}
          {post.tags && post.tags.length > 0 && (
            <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                <Tag size={14} className="text-blue-600" />
                TAGS:
              </span>
              {post.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          )}

          {/* Share Bar */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Share2 size={16} className="text-blue-600" />
              <span>Bagikan Artikel Ini:</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleCopyLink}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 text-xs font-bold cursor-pointer transition-colors"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                <span>{copied ? "Tersalin!" : "Salin Link"}</span>
              </button>

              <a
                href={shareWa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-bold transition-all"
              >
                <span>WhatsApp</span>
              </a>

              <a
                href={shareLinkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-600 hover:text-white text-xs font-bold transition-all"
              >
                <span>LinkedIn</span>
              </a>

              <a
                href={shareTwitter}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-500 hover:text-white text-xs font-bold transition-all"
              >
                <span>Twitter / X</span>
              </a>
            </div>
          </div>

        </div>
      </ScrollReveal>

      {/* REKOMENDASI ARTIKEL SERUPA */}
      {relatedPosts.length > 0 && (
        <ScrollReveal variant="fade-up" delay={250} reAnimate={false}>
          <div className="pt-8 space-y-6 border-t border-slate-200">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Artikel & Wawasan Serupa
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rPost) => (
                <div
                  key={rPost.id}
                  className="group flex flex-col justify-between h-full space-y-3 bg-white border border-slate-100 rounded-2xl p-4 shadow-xs hover:border-blue-200 hover:shadow-md transition-all"
                >
                  <div>
                    <Link href={`/blogs/${rPost.slug}`} className="block relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-3">
                      {rPost.featured_image_url ? (
                        <img
                          src={rPost.featured_image_url}
                          alt={rPost.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <BookOpen size={28} />
                        </div>
                      )}
                    </Link>

                    {rPost.categories && rPost.categories.length > 0 && (
                      <span className="font-extrabold text-[10px] text-blue-600 uppercase tracking-wider block mb-1">
                        {rPost.categories[0].name}
                      </span>
                    )}

                    <Link href={`/blogs/${rPost.slug}`} className="block">
                      <h3 className="font-extrabold text-sm text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                        {rPost.title}
                      </h3>
                    </Link>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span>{formatDate(rPost.publish_date || rPost.created_at)}</span>
                    <Link
                      href={`/blogs/${rPost.slug}`}
                      className="font-bold text-blue-600 hover:text-blue-700 flex items-center gap-0.5"
                    >
                      <span>Baca</span>
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

    </div>
  );
}
