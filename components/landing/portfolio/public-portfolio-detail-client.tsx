"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import type { PortfolioProjectWithRelations } from "@/core/types/portfolio";
import { incrementPortfolioViews } from "@/core/actions/portfolio";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { toast } from "sonner";
import {
  ArrowLeft,
  ExternalLink,
  Calendar,
  Eye,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  FolderCode,
  Layers,
  ChevronRight,
  Maximize2,
  X,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Building2,
  Sparkles,
} from "lucide-react";

function GithubIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

interface PublicPortfolioDetailClientProps {
  project: PortfolioProjectWithRelations;
  relatedProjects: PortfolioProjectWithRelations[];
}

export function PublicPortfolioDetailClient({
  project,
  relatedProjects,
}: PublicPortfolioDetailClientProps) {
  const [copied, setCopied] = useState(false);
  const [currentViewCount, setCurrentViewCount] = useState<number>(
    project.view_count || 0
  );
  const [pageUrl, setPageUrl] = useState("");
  const hasIncrementedRef = useRef(false);

  // Lightbox Modal state
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);

  // Combine thumbnail & gallery images for lightbox viewing
  const allImages = React.useMemo(() => {
    const images: { url: string; caption?: string }[] = [];
    if (project.thumbnail_url) {
      images.push({ url: project.thumbnail_url, caption: "Thumbnail Utama Proyek" });
    }
    if (project.gallery_images && project.gallery_images.length > 0) {
      project.gallery_images.forEach((g) => {
        if (g.image_url && g.image_url !== project.thumbnail_url) {
          images.push({ url: g.image_url, caption: g.caption || undefined });
        }
      });
    }
    return images;
  }, [project]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setPageUrl(window.location.href);
    }
  }, []);

  // 24-Hour Session Deduplication View Count Incrementation
  useEffect(() => {
    if (!project?.id || hasIncrementedRef.current) return;

    const storageKey = `rinel_portfolio_view_${project.id}`;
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
      incrementPortfolioViews(project.id).catch((err) =>
        console.error("Failed to increment views:", err)
      );
      setCurrentViewCount((prev) => prev + 1);
    }
  }, [project?.id]);

  const handleCopyLink = () => {
    const urlToCopy =
      pageUrl || (typeof window !== "undefined" ? window.location.href : "");
    if (navigator.clipboard && urlToCopy) {
      navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      toast.success("Tautan proyek berhasil disalin!");
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const shareWa = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `${project.project_name} - ${pageUrl}`
  )}`;
  const shareTwitter = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    project.project_name
  )}&url=${encodeURIComponent(pageUrl)}`;
  const shareLinkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    pageUrl
  )}`;

  return (
    <div className="w-full max-w-5xl mx-auto px-6 lg:px-8 py-8 text-slate-900 bg-white font-sans selection:bg-blue-600 selection:text-white space-y-10">

      {/* ─── BREADCRUMB BACK LINK ─── */}
      <ScrollReveal variant="fade-right" delay={50} reAnimate={false}>
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors group cursor-pointer"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Kembali ke Portfolio</span>
        </Link>
      </ScrollReveal>

      {/* ─── PROJECT HERO HEADER ─── */}
      <ScrollReveal variant="fade-down" delay={100} reAnimate={false}>
        <div className="space-y-5">
          {/* Category Tag + Featured Badge */}
          <div className="flex flex-wrap items-center gap-2">
            {project.categories && project.categories.length > 0 ? (
              project.categories.map((cat) => (
                <span
                  key={cat.id}
                  className="font-extrabold text-xs text-blue-600 bg-blue-50 border border-blue-200/80 px-3 py-1 rounded-full uppercase tracking-wider"
                >
                  {cat.name}
                </span>
              ))
            ) : (
              <span className="font-extrabold text-xs text-blue-600 bg-blue-50 border border-blue-200/80 px-3 py-1 rounded-full uppercase tracking-wider">
                PORTFOLIO SHOWCASE
              </span>
            )}

            {project.is_featured && (
              <span className="bg-amber-500 text-white font-extrabold text-xs px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-xs">
                <Sparkles size={12} />
                Featured Project
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
            {project.project_name}
          </h1>

          {/* Short Description */}
          {project.short_description && (
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-normal border-l-4 border-blue-600 pl-4 py-1 italic bg-slate-50 rounded-r-xl">
              {project.short_description}
            </p>
          )}

          {/* Meta Bar & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-b border-slate-200 py-4 text-xs sm:text-sm">
            {/* Left: Client & Duration */}
            <div className="flex flex-wrap items-center gap-4 text-slate-600">
              {project.client && (
                <div className="flex items-center gap-2 font-bold text-slate-800 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                  {project.client.logo_url ? (
                    <img
                      src={project.client.logo_url}
                      alt={project.client.company_name}
                      className="w-5 h-5 object-contain rounded-sm"
                    />
                  ) : (
                    <Building2 size={16} className="text-blue-600" />
                  )}
                  <span>{project.client.company_name}</span>
                </div>
              )}

              {project.project_duration && (
                <span className="flex items-center gap-1.5 font-medium text-slate-500">
                  <Calendar size={15} className="text-slate-400" />
                  {project.project_duration}
                </span>
              )}

              <span className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full text-xs font-bold text-slate-700">
                <Eye size={14} className="text-blue-600" />
                {currentViewCount} Views
              </span>
            </div>

            {/* Right: Live Demo & GitHub Links */}
            <div className="flex items-center gap-3">
              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-xs"
                >
                  <span>Visit Website</span>
                  <ExternalLink size={14} />
                </a>
              )}

              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-xs"
                >
                  <GithubIcon size={14} />
                  <span>Repository</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* ─── FEATURED COVER IMAGE ─── */}
      {project.thumbnail_url && (
        <ScrollReveal variant="zoom-in" delay={150} reAnimate={false}>
          <div
            onClick={() => setActiveImageIndex(0)}
            className="group relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-md aspect-[16/9] bg-slate-100 cursor-pointer"
          >
            <img
              src={project.thumbnail_url}
              alt={project.project_name}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-slate-900/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="bg-white/90 backdrop-blur-md text-slate-900 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg">
                <Maximize2 size={14} />
                Zoom Image
              </span>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* ─── KEY FEATURES & HIGHLIGHTS ─── */}
      {project.features && project.features.length > 0 && (
        <ScrollReveal variant="fade-up" delay={200} reAnimate={false}>
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="text-blue-600" size={22} />
              Key Features & Highlights
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {project.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-2xs"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                    ✓
                  </div>
                  <span className="text-slate-800 text-sm font-medium leading-snug">
                    {feat}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* ─── TECHNOLOGIES STACK USED ─── */}
      {project.technologies && project.technologies.length > 0 && (
        <ScrollReveal variant="fade-up" delay={220} reAnimate={false}>
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Layers size={22} className="text-blue-600" />
              Technologies & Architecture
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {project.technologies.map((tech) => (
                <div
                  key={tech.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-blue-300 transition-colors"
                >
                  {tech.icon_url ? (
                    <img
                      src={tech.icon_url}
                      alt={tech.name}
                      className="w-6 h-6 object-contain"
                    />
                  ) : (
                    <FolderCode size={20} className="text-blue-600 shrink-0" />
                  )}
                  <span className="font-bold text-xs sm:text-sm text-slate-800 truncate">
                    {tech.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* ─── GALLERY / SCREENSHOTS LIGHTBOX SHOWCASE ─── */}
      {project.gallery_images && project.gallery_images.length > 0 && (
        <ScrollReveal variant="fade-up" delay={240} reAnimate={false}>
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              Project Gallery / Screenshots
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {project.gallery_images.map((gImg, idx) => {
                const imgGlobalIndex = allImages.findIndex((img) => img.url === gImg.image_url);
                return (
                  <div
                    key={gImg.id}
                    onClick={() =>
                      setActiveImageIndex(imgGlobalIndex !== -1 ? imgGlobalIndex : 0)
                    }
                    className="group relative rounded-xl overflow-hidden border border-slate-200 aspect-[16/10] bg-slate-100 cursor-pointer shadow-xs hover:shadow-md transition-all"
                  >
                    <img
                      src={gImg.image_url}
                      alt={gImg.caption || `Screenshot ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Maximize2 className="text-white" size={20} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* ─── SHARE BAR ─── */}
      <ScrollReveal variant="fade-up" delay={260} reAnimate={false}>
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <Share2 size={16} className="text-blue-600" />
            <span>Share This Project:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyLink}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 text-xs font-bold cursor-pointer transition-colors"
            >
              {copied ? (
                <Check size={14} className="text-emerald-600" />
              ) : (
                <Copy size={14} />
              )}
              <span>{copied ? "Copied!" : "Copy Link"}</span>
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
      </ScrollReveal>

      {/* ─── REKOMENDASI PROYEK SERUPA ─── */}
      {relatedProjects.length > 0 && (
        <ScrollReveal variant="fade-up" delay={280} reAnimate={false}>
          <div className="pt-8 space-y-6 border-t border-slate-200">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Other Portfolio Projects
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((rProj) => (
                <div
                  key={rProj.id}
                  className="group flex flex-col justify-between h-full space-y-3 bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <div>
                    <Link
                      href={`/portfolio/${rProj.slug}`}
                      className="block relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-3"
                    >
                      {rProj.thumbnail_url ? (
                        <img
                          src={rProj.thumbnail_url}
                          alt={rProj.project_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <FolderCode size={28} />
                        </div>
                      )}
                    </Link>

                    {rProj.categories && rProj.categories.length > 0 && (
                      <span className="font-extrabold text-[10px] text-blue-600 uppercase tracking-wider block mb-1">
                        {rProj.categories[0].name}
                      </span>
                    )}

                    <Link href={`/portfolio/${rProj.slug}`} className="block">
                      <h3 className="font-extrabold text-sm text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                        {rProj.project_name}
                      </h3>
                    </Link>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>{rProj.project_duration || "Proyek Digital"}</span>
                    <Link
                      href={`/portfolio/${rProj.slug}`}
                      className="font-bold text-blue-600 hover:text-blue-700 flex items-center gap-0.5"
                    >
                      <span>View</span>
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* ─── LIGHTBOX MODAL DIALOG ─── */}
      {activeImageIndex !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <button
            onClick={() => setActiveImageIndex(null)}
            className="absolute top-5 right-5 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <X size={24} />
          </button>

          {allImages.length > 1 && (
            <>
              <button
                onClick={() =>
                  setActiveImageIndex((prev) =>
                    prev === null || prev === 0 ? allImages.length - 1 : prev - 1
                  )
                }
                className="absolute left-4 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <ChevronLeftIcon size={24} />
              </button>
              <button
                onClick={() =>
                  setActiveImageIndex((prev) =>
                    prev === null || prev === allImages.length - 1 ? 0 : prev + 1
                  )
                }
                className="absolute right-4 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <ChevronRightIcon size={24} />
              </button>
            </>
          )}

          <div className="max-w-4xl max-h-[85vh] space-y-2 text-center">
            <img
              src={allImages[activeImageIndex].url}
              alt="Lightbox image"
              className="max-w-full max-h-[75vh] object-contain mx-auto rounded-xl shadow-2xl"
            />
            {allImages[activeImageIndex].caption && (
              <p className="text-white/80 text-sm font-medium">
                {allImages[activeImageIndex].caption}
              </p>
            )}
            <p className="text-white/40 text-xs">
              {activeImageIndex + 1} / {allImages.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
