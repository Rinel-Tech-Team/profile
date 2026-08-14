"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import type {
  ClientWithRelations,
  ClientIndustry,
  ClientTestimonialWithRelations,
} from "@/core/types/clients";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import {
  Building2,
  ExternalLink,
  Search,
  Sparkles,
  Star,
  Quote,
  ShieldCheck,
  Zap,
  Clock,
  CheckCircle2,
  ArrowRight,
  Briefcase,
  Users,
  Award,
  TrendingUp,
} from "lucide-react";

interface PublicClientsClientProps {
  clients: ClientWithRelations[];
  industries: ClientIndustry[];
  testimonials: ClientTestimonialWithRelations[];
}

export function PublicClientsClient({
  clients,
  industries,
  testimonials,
}: PublicClientsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState<string>("all");
  const [activeTestimonialTab, setActiveTestimonialTab] = useState<number>(0);

  // Industry counts
  const industryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: clients.length };
    industries.forEach((ind) => {
      counts[ind.slug] = clients.filter(
        (c) => c.industry?.slug === ind.slug || c.industry_id === ind.id
      ).length;
    });
    return counts;
  }, [clients, industries]);

  // Filtered Clients list
  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        client.company_name.toLowerCase().includes(query) ||
        client.industry?.name.toLowerCase().includes(query);

      const matchesIndustry =
        selectedIndustry === "all" ||
        client.industry?.slug === selectedIndustry ||
        client.industry_id === selectedIndustry;

      return matchesSearch && matchesIndustry;
    });
  }, [clients, searchQuery, selectedIndustry]);

  return (
    <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-8 text-slate-900 bg-white font-sans selection:bg-blue-600 selection:text-white space-y-16">

      {/* ─── 1. PAGE HERO HEADER & TRUST BADGES ─── */}
      <ScrollReveal variant="fade-down" delay={50} reAnimate={false}>
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-600 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles size={14} className="text-blue-600 animate-pulse" />
            <span>Trusted Partners & Clients Showcase</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Building Digital Growth With <span className="text-blue-600">Industry Leaders</span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
            Discover the companies, enterprises, and institutions that trust Rinel Tech Nusantara to deliver high-performance software systems and digital transformation solutions.
          </p>

          {/* Quick Metrics Bar */}
          {/* <div className="pt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-blue-600 font-black text-2xl sm:text-3xl">
                <Users size={22} className="text-blue-600" />
                <span>{clients.length > 0 ? `${clients.length}+` : "30+"}</span>
              </div>
              <p className="text-xs font-bold text-slate-600">Active Partners</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-emerald-600 font-black text-2xl sm:text-3xl">
                <TrendingUp size={22} className="text-emerald-600" />
                <span>99.8%</span>
              </div>
              <p className="text-xs font-bold text-slate-600">Client Satisfaction</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-indigo-600 font-black text-2xl sm:text-3xl">
                <Briefcase size={22} className="text-indigo-600" />
                <span>100+</span>
              </div>
              <p className="text-xs font-bold text-slate-600">Delivered Systems</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-amber-500 font-black text-2xl sm:text-3xl">
                <Award size={22} className="text-amber-500" />
                <span>24/7</span>
              </div>
              <p className="text-xs font-bold text-slate-600">Dedicated Support</p>
            </div>
          </div> */}
        </div>
      </ScrollReveal>

      {/* ─── 2. SEARCH & FILTER CONTROLS ─── */}
      <ScrollReveal variant="fade-up" delay={100} reAnimate={false}>
        <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xs">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search company name or industry..."
                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 transition-all font-medium shadow-2xs"
              />
            </div>

            {/* Total Results Count */}
            <div className="text-xs font-bold text-slate-500">
              Showing <span className="text-slate-900 font-extrabold">{filteredClients.length}</span> Partner Companies
            </div>
          </div>

          {/* Industry Filter Pills */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/60">
            <button
              onClick={() => setSelectedIndustry("all")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${selectedIndustry === "all"
                  ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
            >
              All Industries ({clients.length})
            </button>

            {industries.map((ind) => {
              const isSelected = selectedIndustry === ind.slug || selectedIndustry === ind.id;
              const count = industryCounts[ind.slug] || 0;
              return (
                <button
                  key={ind.id}
                  onClick={() => setSelectedIndustry(ind.slug)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${isSelected
                      ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                >
                  {ind.name} {count > 0 && `(${count})`}
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* ─── 3. CLIENT CARDS GRID ─── */}
      <ScrollReveal variant="fade-up" delay={150} reAnimate={false}>
        {filteredClients.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredClients.map((client, idx) => (
              <div
                key={client.id}
                className="group bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between h-full shadow-2xs hover:shadow-xl hover:border-blue-300 transition-all duration-300 space-y-5"
              >
                <div className="space-y-4">
                  {/* Company Logo Header Container */}
                  <div className="w-full aspect-[16/9] rounded-xl bg-slate-50/80 border border-slate-100 p-4 flex items-center justify-center relative overflow-hidden group-hover:bg-blue-50/40 transition-colors">
                    {client.logo_url ? (
                      <img
                        src={client.logo_url}
                        alt={client.company_name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-slate-400">
                        <Building2 size={36} className="text-slate-300" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {client.company_name}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Company Name & Industry Badge */}
                  <div className="space-y-1.5">
                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {client.company_name}
                    </h3>

                    {client.industry ? (
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200/60 text-blue-700 text-[11px] font-extrabold uppercase tracking-wider">
                        {client.industry.name}
                      </span>
                    ) : (
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-bold uppercase tracking-wider">
                        Corporate Partner
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Footer: Project Count & External Link */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  {client.project_count > 0 ? (
                    <span className="text-slate-500 font-medium text-[11px] flex items-center gap-1">
                      <CheckCircle2 size={13} className="text-emerald-500" />
                      {client.project_count} {client.project_count === 1 ? "Project" : "Projects"}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px] italic">Strategic Client</span>
                  )}

                  {client.website ? (
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-extrabold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer text-xs"
                    >
                      <span>Visit Site</span>
                      <ExternalLink size={13} />
                    </a>
                  ) : (
                    <span className="text-slate-300 text-xs">Verified</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
            <Building2 size={40} className="mx-auto text-slate-300 mb-3" />
            <p className="font-bold text-base text-slate-700">No Clients Found.</p>
            <p className="text-xs text-slate-500 mt-1">
              Try searching with another keyword or select a different industry filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedIndustry("all");
              }}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs cursor-pointer hover:bg-blue-700 transition-colors shadow-xs"
            >
              Reset Client Filters
            </button>
          </div>
        )}
      </ScrollReveal>

      {/* ─── 4. CLIENT TESTIMONIALS SHOWCASE SECTION ─── */}
      {testimonials.length > 0 && (
        <ScrollReveal variant="fade-up" delay={200} reAnimate={false}>
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden border border-slate-800 space-y-8">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

            {/* Testimonial Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6 relative z-10">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-cyan-400 text-xs font-bold uppercase tracking-wider">
                  <Quote size={12} />
                  <span>Client Testimonials</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                  What Our Partners Say
                </h2>
              </div>
              <p className="text-slate-400 text-xs sm:text-sm">
                Authentic feedback from technical leads and decision makers.
              </p>
            </div>

            {/* Testimonials Carousel Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 flex flex-col justify-between h-full space-y-4 shadow-md hover:border-blue-500 transition-colors"
                >
                  <div className="space-y-3">
                    {/* Rating Stars */}
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} size={15} fill="currentColor" />
                      ))}
                    </div>

                    {/* Content Quote */}
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed italic font-normal">
                      "{t.content}"
                    </p>
                  </div>

                  {/* Author Meta Info */}
                  <div className="pt-4 border-t border-slate-700/60 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-700 border border-slate-600 overflow-hidden shrink-0 flex items-center justify-center text-white font-bold text-xs">
                      {t.avatar_url ? (
                        <img
                          src={t.avatar_url}
                          alt={t.author_name || "Client Avatar"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{t.author_name ? t.author_name.charAt(0) : "C"}</span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-extrabold text-xs text-white truncate">
                        {t.author_name || "Corporate Executive"}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate">
                        {t.author_position || t.client?.company_name || "Partner Client"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* ─── 5. PILLARS OF CLIENT SUCCESS & COLLABORATION ─── */}
      <ScrollReveal variant="fade-up" delay={240} reAnimate={false}>
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Why Corporate Leaders Choose Rinel Tech
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm">
              We combine enterprise engineering standards with transparent execution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-md transition-all space-y-3">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Zap size={24} />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">
                Tailored Architecture
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Custom software systems engineered specifically to solve your core business bottlenecks.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-md transition-all space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck size={24} />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">
                Enterprise Security
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Strict data privacy standards, role-based access control, and robust cloud infrastructure.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-md transition-all space-y-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Clock size={24} />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">
                On-Time Sprint Delivery
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Agile development methodology with transparent weekly milestone tracking.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-md transition-all space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="font-extrabold text-base text-slate-900">
                Continuous SLAs
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Long-term technical support, proactive monitoring, and continuous system maintenance.
              </p>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* ─── 6. CALL TO ACTION BANNER ─── */}
      <ScrollReveal variant="fade-up" delay={280} reAnimate={false}>
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
              Ready to Accelerate Your Enterprise Digital Transformation?
            </h2>
            <p className="text-blue-100 text-sm sm:text-base font-normal">
              Consult your technical requirements with our engineering team today and start building scalable digital solutions.
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-slate-900 font-extrabold text-xs sm:text-sm hover:bg-slate-100 transition-all shadow-lg shrink-0 group cursor-pointer"
          >
            <span>Schedule Consultation</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform text-blue-600" />
          </Link>
        </div>
      </ScrollReveal>

    </div>
  );
}
