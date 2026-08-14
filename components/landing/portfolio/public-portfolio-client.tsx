"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import type {
  PortfolioProjectWithRelations,
  PortfolioCategory,
  PortfolioTechnology,
} from "@/core/types/portfolio";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import {
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FolderCode,
  ExternalLink,
  Calendar,
  Eye,
  Layers,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

interface PublicPortfolioClientProps {
  projects: PortfolioProjectWithRelations[];
  categories: PortfolioCategory[];
  technologies: PortfolioTechnology[];
}

export function PublicPortfolioClient({
  projects,
  categories,
  technologies,
}: PublicPortfolioClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTech, setSelectedTech] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 6;

  // Featured Project (Top featured project or fallback to first project)
  const featuredProject = useMemo(() => {
    if (projects.length === 0) return null;
    return projects.find((p) => p.is_featured) || projects[0];
  }, [projects]);

  // Most Popular / Most Viewed Projects (Top 3 by view_count)
  const mostViewedProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => (b.view_count || 0) - (a.view_count || 0))
      .slice(0, 3);
  }, [projects]);

  // Filtered Projects list
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        project.project_name.toLowerCase().includes(query) ||
        project.short_description?.toLowerCase().includes(query) ||
        project.categories?.some((c) => c.name.toLowerCase().includes(query)) ||
        project.technologies?.some((t) => t.name.toLowerCase().includes(query));

      const matchesCategory =
        selectedCategory === "all" ||
        project.categories?.some(
          (c) => c.slug === selectedCategory || c.id === selectedCategory
        );

      const matchesTech =
        selectedTech === "all" ||
        project.technologies?.some(
          (t) => t.slug === selectedTech || t.id === selectedTech
        );

      return matchesSearch && matchesCategory && matchesTech;
    });
  }, [projects, searchQuery, selectedCategory, selectedTech]);

  // Grid Projects source excluding hero featured project if no filters applied
  const gridProjectsSource = useMemo(() => {
    if (
      !searchQuery &&
      selectedCategory === "all" &&
      selectedTech === "all" &&
      featuredProject
    ) {
      return filteredProjects.filter((p) => p.id !== featuredProject.id);
    }
    return filteredProjects;
  }, [filteredProjects, featuredProject, searchQuery, selectedCategory, selectedTech]);

  // Pagination logic
  const totalPages = Math.max(
    1,
    Math.ceil(gridProjectsSource.length / projectsPerPage)
  );
  const currentGridProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * projectsPerPage;
    return gridProjectsSource.slice(startIndex, startIndex + projectsPerPage);
  }, [gridProjectsSource, currentPage, projectsPerPage]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: projects.length };
    categories.forEach((cat) => {
      counts[cat.slug] = projects.filter((p) =>
        p.categories?.some((c) => c.slug === cat.slug)
      ).length;
    });
    return counts;
  }, [projects, categories]);

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
  };

  const handleTechSelect = (slug: string) => {
    setSelectedTech((prev) => (prev === slug ? "all" : slug));
    setCurrentPage(1);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-8 text-slate-900 bg-white font-sans selection:bg-blue-600 selection:text-white">

      {/* ─── PAGE HEADER TITLE & DESCRIPTION ─── */}
      <ScrollReveal variant="fade-down" delay={50} reAnimate={false}>
        <div className="mb-10 text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-600 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles size={14} className="text-blue-600 animate-pulse" />
            <span>Showcase Projects & Portfolio</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Digital Works & Portfolio <span className="text-blue-600">Showcase</span>
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
            Explore our collection of web applications, enterprise systems, cloud integrations, and digital solutions built with performance and quality standards.
          </p>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* ─── MAIN CONTENT COLUMN (LEFT ~ 8/12) ─── */}
        <div className="lg:col-span-8 space-y-10">

          {/* 1. TOP FEATURED HERO PROJECT */}
          {featuredProject &&
            !searchQuery &&
            selectedCategory === "all" &&
            selectedTech === "all" && (
              <ScrollReveal variant="fade-up" delay={100} reAnimate={false}>
                <div className="group bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800">
                  {/* Decorative Glow */}
                  <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-center relative z-10">
                    {/* Image Card Left */}
                    <Link
                      href={`/portfolio/${featuredProject.slug}`}
                      className="md:col-span-6 block relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 shadow-md"
                    >
                      {featuredProject.thumbnail_url ? (
                        <img
                          src={featuredProject.thumbnail_url}
                          alt={featuredProject.project_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-500 bg-slate-800">
                          <FolderCode size={48} />
                        </div>
                      )}

                      {/* Featured Tag Badge */}
                      <div className="absolute top-3 left-3 bg-blue-600 text-white font-extrabold text-[10px] uppercase px-3 py-1 rounded-full shadow-md tracking-wider flex items-center gap-1">
                        <Sparkles size={12} />
                        Featured Project
                      </div>
                    </Link>

                    {/* Details Right */}
                    <div className="md:col-span-6 space-y-4">
                      {/* Categories & Duration */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {featuredProject.categories &&
                          featuredProject.categories.length > 0 ? (
                          <span className="font-extrabold text-cyan-400 uppercase tracking-wider">
                            {featuredProject.categories[0].name}
                          </span>
                        ) : (
                          <span className="font-extrabold text-cyan-400 uppercase tracking-wider">
                            WEB & ENTERPRISE
                          </span>
                        )}

                        {featuredProject.project_duration && (
                          <>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-300 font-medium flex items-center gap-1">
                              <Calendar size={12} className="text-slate-400" />
                              {featuredProject.project_duration}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Title */}
                      <Link href={`/portfolio/${featuredProject.slug}`} className="block">
                        <h2 className="text-2xl lg:text-3xl font-extrabold text-white hover:text-cyan-400 transition-colors leading-snug line-clamp-2">
                          {featuredProject.project_name}
                        </h2>
                      </Link>

                      {/* Excerpt / Short Description */}
                      <p className="text-slate-300 text-sm leading-relaxed line-clamp-3 font-normal">
                        {featuredProject.short_description ||
                          "Aplikasi web modern berperforma tinggi yang dirancang dengan arsitektur skalabel dan visual eksklusif."}
                      </p>

                      {/* Tech Stack Badges */}
                      {featuredProject.technologies &&
                        featuredProject.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {featuredProject.technologies.slice(0, 4).map((tech) => (
                              <span
                                key={tech.id}
                                className="px-2.5 py-0.5 rounded-md bg-slate-800/90 border border-slate-700 text-slate-300 text-[11px] font-semibold"
                              >
                                {tech.name}
                              </span>
                            ))}
                          </div>
                        )}

                      {/* CTA & Actions */}
                      <div className="pt-3 flex items-center gap-3">
                        <Link
                          href={`/portfolio/${featuredProject.slug}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md group/btn"
                        >
                          <span>View Project Detail</span>
                          <ArrowRight
                            size={14}
                            className="group-hover/btn:translate-x-1 transition-transform"
                          />
                        </Link>

                        {featuredProject.live_url && (
                          <a
                            href={featuredProject.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                            title="Live Demo Website"
                          >
                            <ExternalLink size={16} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            )}

          {/* Divider */}
          <div className="border-t border-slate-200/80 my-8" />

          {/* 2. MAIN PROJECTS GRID */}
          {currentGridProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {currentGridProjects.map((project, idx) => (
                <ScrollReveal
                  key={project.id}
                  variant="fade-up"
                  delay={100 + (idx % 2) * 80}
                  reAnimate={false}
                >
                  <div className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:border-blue-300 transition-all duration-300 flex flex-col justify-between h-full">
                    <div>
                      {/* Image Thumbnail Header */}
                      <Link
                        href={`/portfolio/${project.slug}`}
                        className="block relative aspect-[16/10] overflow-hidden bg-slate-100 border-b border-slate-100"
                      >
                        {project.thumbnail_url ? (
                          <img
                            src={project.thumbnail_url}
                            alt={project.project_name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-50">
                            <FolderCode size={36} />
                          </div>
                        )}

                        {/* Category Overlay Tag */}
                        {project.categories && project.categories.length > 0 && (
                          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-blue-700 font-extrabold text-[10px] uppercase px-2.5 py-1 rounded-md shadow-xs border border-slate-200/60 tracking-wider">
                            {project.categories[0].name}
                          </div>
                        )}

                        {project.is_featured && (
                          <div className="absolute top-3 right-3 bg-blue-600 text-white font-extrabold text-[10px] uppercase px-2 py-0.5 rounded-full shadow-xs tracking-wider flex items-center gap-1">
                            <Sparkles size={10} />
                            Featured
                          </div>
                        )}
                      </Link>

                      {/* Card Content Body */}
                      <div className="p-5 space-y-3">
                        {/* Title */}
                        <Link href={`/portfolio/${project.slug}`} className="block">
                          <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                            {project.project_name}
                          </h3>
                        </Link>

                        {/* Short Description */}
                        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed line-clamp-3 font-normal">
                          {project.short_description ||
                            "Klik untuk melihat rincian studi kasus dan teknologi proyek ini..."}
                        </p>

                        {/* Features list snippets */}
                        {project.features && project.features.length > 0 && (
                          <div className="space-y-1 pt-1">
                            {project.features.slice(0, 2).map((feat, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-1.5 text-xs text-slate-600"
                              >
                                <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                                <span className="truncate">{feat}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      {/* Tech Pills */}
                      <div className="flex flex-wrap gap-1 items-center max-w-[70%] overflow-hidden">
                        {project.technologies && project.technologies.length > 0 ? (
                          project.technologies.slice(0, 3).map((t) => (
                            <span
                              key={t.id}
                              className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-[11px] font-medium"
                            >
                              {t.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 text-[11px]">Next.js / React</span>
                        )}
                      </div>

                      {/* View Link */}
                      <Link
                        href={`/portfolio/${project.slug}`}
                        className="font-extrabold text-blue-600 group-hover:text-blue-700 flex items-center gap-1 text-xs shrink-0 cursor-pointer"
                      >
                        <span>Detail</span>
                        <ArrowRight
                          size={13}
                          className="group-hover:translate-x-1 transition-transform"
                        />
                      </Link>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
              <FolderCode size={40} className="mx-auto text-slate-300 mb-3" />
              <p className="font-bold text-base text-slate-700">
                Project Not Found.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Try using another keyword or select a different category filter.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                  setSelectedTech("all");
                  setCurrentPage(1);
                }}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs cursor-pointer hover:bg-blue-700 transition-colors shadow-xs"
              >
                Reset Filter Portfolio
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

          {/* WIDGET 1: SEARCH PORTFOLIO */}
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-slate-900">Search Project</h3>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Cari nama proyek, fitur, teknologi..."
                className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          {/* WIDGET 2: CATEGORIES FILTER */}
          <div className="space-y-4 pt-2">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center justify-between">
              <span>Project Categories</span>
              <Layers size={16} className="text-blue-600" />
            </h3>
            <div className="space-y-1">
              {/* All Projects item */}
              <button
                onClick={() => handleCategorySelect("all")}
                className={`w-full flex items-center justify-between py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${selectedCategory === "all"
                  ? "text-blue-600"
                  : "text-slate-700 hover:text-blue-600"
                  }`}
              >
                <span>All Projects</span>
                <span className="bg-slate-100 border border-slate-200/80 text-slate-600 text-[11px] font-bold px-2 py-0.5 rounded-md">
                  {projects.length}
                </span>
              </button>

              {/* Dynamic Categories */}
              {categories.map((cat) => {
                const count = categoryCounts[cat.slug] || 0;
                const isSelected =
                  selectedCategory === cat.slug || selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`w-full flex items-center justify-between py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${isSelected
                      ? "text-blue-600"
                      : "text-slate-700 hover:text-blue-600"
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

          {/* WIDGET 3: TECHNOLOGIES BADGES FILTER */}
          {technologies.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-extrabold text-slate-900">
                Filter Technologies
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {technologies.map((tech) => {
                  const isSelected =
                    selectedTech === tech.slug || selectedTech === tech.id;
                  return (
                    <button
                      key={tech.id}
                      onClick={() => handleTechSelect(tech.slug)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border ${isSelected
                        ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
                        }`}
                    >
                      {tech.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* WIDGET 4: MOST VIEWED SHOWCASE */}
          {mostViewedProjects.length > 0 && (
            <div className="space-y-4 pt-2">
              <h3 className="text-base font-extrabold text-slate-900">
                Most Viewed Projects
              </h3>
              <div className="space-y-4">
                {mostViewedProjects.map((proj, idx) => (
                  <div key={proj.id} className="flex items-center gap-3 group">
                    {/* Number */}
                    <span className="text-2xl font-black text-slate-300 w-5 shrink-0 text-center">
                      {idx + 1}
                    </span>

                    {/* Title & View Count */}
                    <div className="flex-1 space-y-0.5 min-w-0">
                      <Link
                        href={`/portfolio/${proj.slug}`}
                        className="font-bold text-xs sm:text-sm text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug block"
                      >
                        {proj.project_name}
                      </Link>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Eye size={12} className="text-blue-500" />
                          {proj.view_count || 0} Views
                        </span>
                      </div>
                    </div>

                    {/* Small Image Thumbnail */}
                    <Link
                      href={`/portfolio/${proj.slug}`}
                      className="w-16 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-100 shadow-xs block"
                    >
                      {proj.thumbnail_url ? (
                        <img
                          src={proj.thumbnail_url}
                          alt={proj.project_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                          <FolderCode size={16} />
                        </div>
                      )}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
