"use client";

import React, { useState } from "react";
import type { HomeSettings } from "@/core/types/home";
import type { PortfolioProjectWithRelations } from "@/core/types/portfolio";
import type { ServicePackageWithRelations } from "@/core/types/services";
import type { ClientTestimonialWithRelations } from "@/core/types/clients";
import {
  Star,
  CheckCircle2,
  Shield,
  Mail,
  Phone,
  Layers,
  Cpu,
  Server,
  ArrowRight,
  Menu,
  X,
  Building2,
  Sparkles,
  Award,
  Users,
  Briefcase,
  Clock,
  Send,
  ExternalLink,
  MessageSquare,
  Globe,
  Compass,
  Target
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { sendContactMessageAction } from "@/core/actions/contact";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.75a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}


interface HomeLandingViewProps {
  settings: HomeSettings;
  projects?: PortfolioProjectWithRelations[];
  packages?: ServicePackageWithRelations[];
  testimonials?: ClientTestimonialWithRelations[];
  isPreview?: boolean;
}

// Fallback Mock Packages
const MOCK_PACKAGES: ServicePackageWithRelations[] = [
  {
    id: "mock-1",
    service_id: "srv-1",
    name: "Starter Digital",
    price: 5000000,
    description: "Pengembangan awal dan aplikasi esensial untuk mendigitalkan proses bisnis dasar dengan keamanan standar industri.",
    features: ["Web Development Responsive", "Setup Hosting & Domain", "Integrasi CMS basic", "Dukungan Teknis 30 Hari"],
    is_popular: false,
    is_public: true,
    sort_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    service: null
  },
  {
    id: "mock-2",
    service_id: "srv-2",
    name: "Advanced Business",
    price: 15000000,
    description: "Sistem terintegrasi dengan analitik data, API kustom, dan arsitektur cloud untuk skalabilitas bisnis menengah.",
    features: ["Aplikasi Web & Mobile Full-stack", "Integrasi API & Database Lanjut", "Keamanan High Level & SSL", "Dukungan Teknis Priority"],
    is_popular: true,
    is_public: true,
    sort_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    service: null
  },
  {
    id: "mock-3",
    service_id: "srv-3",
    name: "Custom Enterprise",
    price: 35000000,
    description: "Solusi arsitektur end-to-end yang dirancang khusus untuk memenuhi kebutuhan operasional kompleks berstandar tinggi.",
    features: ["Arsitektur Microservices Cloud", "Keamanan Tingkat Enterprise", "Dedicated Tech Consultant", "SLA Availability 99.9%"],
    is_popular: false,
    is_public: true,
    sort_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    service: null
  }
];

// Fallback Mock Testimonials
const MOCK_TESTIMONIALS: ClientTestimonialWithRelations[] = [
  {
    id: "testi-1",
    client_id: "c-1",
    content: "Solusi IT yang sangat membantu operasional bisnis kami. Implementasi cepat dan tim sangat responsif terhadap kebutuhan kustomisasi kami.",
    rating: 5,
    is_public: true,
    author_name: "Budi Santoso",
    author_position: "CEO, PT Nusantara Jaya",
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    client: { id: "c-1", company_name: "Nusantara Jaya", logo_url: null, industry_id: null, website: null, is_public: true, created_at: "", updated_at: "" }
  },
  {
    id: "testi-2",
    client_id: "c-2",
    content: "Transformasi digital yang dilakukan Rinel Tech benar-benar mengubah cara kami melayani pelanggan. Efisiensi operasional kami meningkat drastis.",
    rating: 5,
    is_public: true,
    author_name: "Siti Aminah",
    author_position: "Direktur Operasional, Logistik Maju",
    avatar_url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    client: { id: "c-2", company_name: "Logistik Maju", logo_url: null, industry_id: null, website: null, is_public: true, created_at: "", updated_at: "" }
  },
  {
    id: "testi-3",
    client_id: "c-3",
    content: "Keamanan data dan keandalan sistem adalah prioritas kami. Rinel Tech memberikan arsitektur infrastruktur yang sangat kokoh dan terpercaya.",
    rating: 5,
    is_public: true,
    author_name: "Ardi Wijaya",
    author_position: "CTO, Financial Prime",
    avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    client: { id: "c-3", company_name: "Financial Prime", logo_url: null, industry_id: null, website: null, is_public: true, created_at: "", updated_at: "" }
  }
];

// Fallback Mock Projects
const MOCK_PROJECTS: PortfolioProjectWithRelations[] = [
  {
    id: "p-1",
    project_name: "Enterprise Financial Analytics Dashboard",
    slug: "enterprise-financial-analytics",
    short_description: "Platform dashboard analitik keuangan real-time untuk pemantauan portofolio dan laporan kinerja investasi perusahaan secara otomatis.",
    thumbnail_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600",
    is_featured: true,
    categories: [{ id: "cat-1", name: "Fintech & Analytics", slug: "fintech" }]
  } as any,
  {
    id: "p-2",
    project_name: "Sistem Pelacakan Armada Logistik Real-time",
    slug: "sistem-pelacakan-armada",
    short_description: "Aplikasi IoT GPS tracking dan manajemen rute distribusi untuk meningkatkan efisiensi operasional armada pengiriman.",
    thumbnail_url: "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?auto=format&fit=crop&q=80&w=600",
    is_featured: true,
    categories: [{ id: "cat-2", name: "IoT & Supply Chain", slug: "logistik" }]
  } as any,
  {
    id: "p-3",
    project_name: "Migrasi Hybrid Cloud & Keamanan Siber Enterprise",
    slug: "migrasi-cloud-keamanan",
    short_description: "Modernisasi infrastruktur server cloud hybrid dengan skema enkripsi end-to-end dan proteksi ancaman terpadu.",
    thumbnail_url: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=600",
    is_featured: true,
    categories: [{ id: "cat-3", name: "Cloud Infrastructure", slug: "infrastruktur" }]
  } as any
];

export function HomeLandingView({
  settings,
  projects = [],
  packages = [],
  testimonials = [],
  isPreview = false
}: HomeLandingViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactFormData, setContactFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  // Active datasets
  const displayPackages = packages.length > 0 ? packages.filter(p => p.is_public !== false).slice(0, 3) : MOCK_PACKAGES;
  const displayTestimonials = testimonials.length > 0 ? testimonials.filter(t => t.is_public).slice(0, 3) : MOCK_TESTIMONIALS;
  const displayProjects = projects.filter(p => p.is_featured).slice(0, settings.portfolio.max_items || 3);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmittingContact(true);

    const res = await sendContactMessageAction(contactFormData);
    setIsSubmittingContact(false);

    if (res?.error) {
      Swal.fire({
        icon: "warning",
        title: "Periksa Alamat Email",
        text: res.error,
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    setContactSubmitted(true);
    setContactFormData({ name: "", email: "", message: "" });
    toast.success("Your message has been successfully sent! The Rinel Tech team will contact you shortly.");
  };

  // Format phone number for WhatsApp link
  const formatWaLink = (num?: string) => {
    if (!num) return "https://wa.me/628123456789";
    const cleaned = num.replace(/\D/g, "");
    return `https://wa.me/${cleaned}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-600 selection:text-white relative overflow-x-hidden">
      
      {/* Dynamic Animated Background Glow Elements - Light Version */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-white">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full bg-gradient-to-br from-blue-400/10 to-cyan-400/10 blur-[130px] animate-float-slow" />
        <div className="absolute top-[25%] -right-[15%] w-[50%] h-[50%] rounded-full bg-gradient-to-bl from-emerald-400/10 to-teal-400/10 blur-[140px] animate-float-medium" />
        <div className="absolute top-[60%] -left-[10%] w-[45%] h-[45%] rounded-full bg-gradient-to-tr from-blue-400/10 to-cyan-300/10 blur-[120px] animate-pulse-glow" />
        <div className="absolute -bottom-[10%] right-[15%] w-[45%] h-[45%] rounded-full bg-gradient-to-tl from-emerald-300/10 to-teal-400/10 blur-[130px] animate-float-slow" />
      </div>

      {/* ─── HEADER / NAVBAR ─── */}
      <PublicHeader activePage="home" isPreview={isPreview} />

      {/* ─── HERO SECTION ─── */}
      {settings.hero?.status === "visible" && (() => {
        const isVideoUrl = (url?: string) => {
          if (!url) return false;
          const lower = url.trim().toLowerCase();
          return (
            lower.endsWith(".mp4") ||
            lower.endsWith(".webm") ||
            lower.endsWith(".mov") ||
            lower.endsWith(".ogv") ||
            lower.endsWith(".m4v") ||
            lower.includes("/video/upload/") ||
            lower.includes("/video/")
          );
        };

        const bgVideo = settings.hero.background_video_url?.trim();
        const bgImg = settings.hero.background_url?.trim();

        // Determine if video or image
        const heroVideoUrl = isVideoUrl(bgVideo)
          ? bgVideo
          : isVideoUrl(bgImg)
          ? bgImg
          : bgVideo || null;

        const heroImageUrl = !heroVideoUrl && bgImg ? bgImg : null;

        return (
          <section id="hero" className="relative z-10 w-full min-h-screen flex items-center justify-center overflow-hidden pt-24 lg:pt-28 pb-16">
            {/* Background Media */}
            {heroVideoUrl ? (
              <video 
                autoPlay 
                loop 
                muted 
                playsInline 
                preload="auto"
                ref={(el) => {
                  if (el) {
                    el.muted = true;
                    el.play().catch(() => {});
                  }
                }}
                className="absolute inset-0 w-full h-full object-cover z-0"
                src={heroVideoUrl} 
              />
            ) : heroImageUrl ? (
              <img 
                src={heroImageUrl} 
                alt="Hero Background"
                className="absolute inset-0 w-full h-full object-cover z-0" 
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-900 to-emerald-900 z-0" />
            )}
            
            {/* Dark Overlay for Readability */}
            <div className="absolute inset-0 bg-slate-950/70 z-10" />

          {/* Content Wrapper */}
          <div className="relative z-20 px-6 lg:px-12 py-20 lg:py-32 max-w-7xl mx-auto w-full text-center">
            <div className="max-w-4xl mx-auto space-y-8 flex flex-col items-center">
               <ScrollReveal variant="fade-down" delay={100} reAnimate={true}>
                 <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold tracking-wide uppercase backdrop-blur-md">
                   <Sparkles size={14} className="animate-spin text-blue-300" style={{ animationDuration: "6s" }} />
                   <span>RINEL TECH NUSANTARA • DIGITAL INNOVATION</span>
                 </div>
               </ScrollReveal>
               
               <ScrollReveal variant="fade-up" delay={200} reAnimate={true}>
                 <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight text-white leading-[1.12]">
                   {settings.hero.headline || "Solusi Teknologi Terintegrasi untuk Masa Depan Digital Anda"}
                 </h1>
               </ScrollReveal>
               
               <ScrollReveal variant="fade-up" delay={300} reAnimate={true}>
                 <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl font-normal mx-auto">
                   {settings.hero.subheadline ||
                     "Mendorong inovasi bisnis melalui pengembangan perangkat lunak, infrastruktur TI yang handal, dan transformasi digital menyeluruh dengan keahlian teknis terdepan."}
                 </p>
               </ScrollReveal>

               <ScrollReveal variant="fade-up" delay={400} reAnimate={true}>
                  <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                     <a href="#portfolio" className="interactive-btn px-8 py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 active:scale-95 flex items-center gap-2 group cursor-pointer">
                        <span>View Portfolio</span>
                        <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform duration-300" />
                     </a>
                     <a href={settings.hero.cta_link || "#contact"} className="interactive-btn px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold rounded-xl hover:bg-white/20 hover:border-white/30 active:scale-95 shadow-sm flex items-center gap-2 cursor-pointer">
                        <MessageSquare size={18} className="text-blue-300" />
                        <span>{settings.hero.cta_text || "Hubungi Kami"}</span>
                     </a>
                  </div>
               </ScrollReveal>

               {/* Trust Badges */}
               <ScrollReveal variant="fade-up" delay={500} reAnimate={true}>
                 <div className="pt-8 mt-4 border-t border-white/20 flex flex-wrap justify-center gap-6 sm:gap-10">
                   <div className="flex items-center gap-2.5 group cursor-default">
                     <Shield size={20} className="text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
                     <span className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors">Enterprise Security</span>
                   </div>
                   <div className="flex items-center gap-2.5 group cursor-default">
                     <Cpu size={20} className="text-blue-400 shrink-0 group-hover:scale-110 transition-transform" />
                     <span className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors">High Scalability</span>
                   </div>
                   <div className="flex items-center gap-2.5 group cursor-default">
                     <Clock size={20} className="text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
                     <span className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors">24/7 SLA Support</span>
                   </div>
                 </div>
               </ScrollReveal>
            </div>
          </div>
        </section>
        );
      })()}

      {/* ─── ABOUT SECTION ─── */}
      {settings.about?.status === "visible" && (
        <section id="about" className="relative z-10 py-24 bg-white border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">

            <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

              {/* Left Image */}
              <div className="flex-1 w-full relative">
                <ScrollReveal variant="fade-left" delay={100} reAnimate={true}>
                  <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200 bg-slate-50 group">
                    <img
                      src={
                        settings.about.image_url ||
                        "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800"
                      }
                      alt="PT Rinel Tech Nusantara Team"
                      className="w-full h-[380px] sm:h-[460px] object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />
                  </div>
                </ScrollReveal>
              </div>

              {/* Right Content */}
              <div className="flex-1 space-y-6">
                <ScrollReveal variant="fade-down" delay={150} reAnimate={true}>
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs font-bold uppercase tracking-wider mb-3">
                      <Building2 size={14} />
                      <span>ABOUT US</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                      Rinel Tech Nusantara
                    </h2>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={250} reAnimate={true}>
                  <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                    {settings.about.description ||
                      "Sebagai penyedia teknologi terkemuka, kami berkomitmen untuk memberikan solusi TI yang inovatif, andal, dan dapat diandalkan untuk berbagai sektor industri. Dengan pengalaman bertahun-tahun, tim ahli kami merancang arsitektur sistem yang mengoptimalkan efisiensi operasional dan mempercepat pertumbuhan bisnis klien kami di era digital."}
                  </p>
                </ScrollReveal>

                {/* Visi & Misi Cards if configured */}
                {(settings.about.vision || settings.about.mission) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {settings.about.vision && (
                      <ScrollReveal variant="flip-up" delay={300} reAnimate={true}>
                        <div className="interactive-card p-4.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-500/10 space-y-2">
                          <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
                            <Compass size={18} />
                            <span>Visi</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{settings.about.vision}</p>
                        </div>
                      </ScrollReveal>
                    )}

                    {settings.about.mission && (
                      <ScrollReveal variant="flip-up" delay={450} reAnimate={true}>
                        <div className="interactive-card p-4.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-500/10 space-y-2">
                          <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                            <Target size={18} />
                            <span>Misi</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{settings.about.mission}</p>
                        </div>
                      </ScrollReveal>
                    )}
                  </div>
                )}

                {/* Dynamic Counter Metrics */}
                <ScrollReveal variant="zoom-in" delay={500} reAnimate={true}>
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                    <div className="interactive-card p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-400 hover:shadow-md text-center group cursor-default">
                      <p className="text-2xl sm:text-3xl font-black text-blue-600 group-hover:scale-110 transition-transform duration-300">
                        {settings.about.experience_years ?? 5}+
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1 group-hover:text-slate-800 transition-colors">
                        Tahun Pengalaman
                      </p>
                    </div>

                    <div className="interactive-card p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-400 hover:shadow-md text-center group cursor-default">
                      <p className="text-2xl sm:text-3xl font-black text-emerald-600 group-hover:scale-110 transition-transform duration-300">
                        {settings.about.project_count ?? 50}+
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1 group-hover:text-slate-800 transition-colors">
                        Proyek Selesai
                      </p>
                    </div>

                    <div className="interactive-card p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-400 hover:shadow-md text-center group cursor-default">
                      <p className="text-2xl sm:text-3xl font-black text-indigo-600 group-hover:scale-110 transition-transform duration-300">
                        {settings.about.client_count ?? 20}+
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1 group-hover:text-slate-800 transition-colors">
                        Klien Puas
                      </p>
                    </div>
                  </div>
                </ScrollReveal>

              </div>
            </div>

          </div>
        </section>
      )}

      {/* ─── PORTFOLIO SECTION ─── */}
      {settings.portfolio?.status === "visible" && (
        <section id="portfolio" className="relative z-10 py-24 bg-slate-50 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <ScrollReveal variant="fade-down" delay={100} reAnimate={true}>
              <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
                  <Briefcase size={14} />
                  <span>OUR WORK</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                  {settings.portfolio.section_title || "Flagship Project Portfolio"}
                </h2>
                <p className="text-slate-600 text-sm sm:text-base">
                  {settings.portfolio.section_description ||
                    "Kumpulan solusi teknologi yang telah kami implementasikan untuk membantu transformasi operasional klien kami."}
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayProjects.map((project, idx) => (
                <ScrollReveal key={project.id} variant="flip-up" delay={150 + idx * 120} reAnimate={true}>
                  <div className="interactive-card bg-white rounded-3xl overflow-hidden border border-slate-200 hover:border-blue-400 shadow-md hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 group flex flex-col cursor-pointer h-full">
                    <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                      {project.thumbnail_url ? (
                        <img src={project.thumbnail_url} alt={project.project_name} className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 font-medium">Rinel Tech Project</div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex flex-wrap gap-1.5 mb-2.5">
                          {project.categories && project.categories.length > 0 ? (
                            project.categories.map((cat) => (
                              <span key={cat.id} className="inline-block text-xs font-semibold text-blue-700 px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200 group-hover:border-blue-300 transition-colors">{cat.name}</span>
                            ))
                          ) : (
                            <span className="inline-block text-xs font-semibold text-blue-700 px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200">Software Solution</span>
                          )}
                        </div>
                        <h3 className="font-bold text-slate-900 text-xl leading-snug group-hover:text-blue-600 transition-colors flex items-center justify-between">
                          <span>{project.project_name}</span>
                          <ArrowRight size={18} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-blue-600 shrink-0" />
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">{project.short_description}</p>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── TESTIMONIALS SECTION ─── */}
      {settings.testimonials?.status === "visible" && (
        <section id="testimonials" className="relative z-10 py-24 border-t border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <ScrollReveal variant="fade-up" delay={100} reAnimate={true}>
              <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider">
                  <Users size={14} />
                  <span>CLIENT TESTIMONIALS</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                  {settings.testimonials.section_title || "Apa Kata Klien Kami"}
                </h2>
                {settings.testimonials.section_description && (
                  <p className="text-slate-600 text-sm sm:text-base">
                    {settings.testimonials.section_description}
                  </p>
                )}
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {displayTestimonials.map((t, idx) => (
                <ScrollReveal key={t.id} variant="fade-right" delay={150 + idx * 150} reAnimate={true}>
                  <div className="interactive-card bg-white p-8 rounded-3xl border border-slate-200 hover:border-indigo-400 shadow-md hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col justify-between space-y-6 group cursor-default h-full">
                    <div className="space-y-4">
                      <div className="flex items-center gap-1 text-amber-400 group-hover:scale-105 transition-transform duration-300 origin-left">
                        {Array.from({ length: t.rating || 5 }).map((_, i) => (
                          <Star key={i} size={18} fill="currentColor" />
                        ))}
                      </div>
                      <p className="text-slate-700 text-sm sm:text-base italic leading-relaxed">
                        "{t.content}"
                      </p>
                    </div>
                    <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                      <div className="w-12 h-12 rounded-full bg-slate-100 overflow-hidden shrink-0 border border-slate-300 group-hover:border-indigo-400 transition-colors">
                        {t.avatar_url ? (
                          <img src={t.avatar_url} alt={t.author_name || "Client Avatar"} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-700 font-bold text-sm">
                            {(t.author_name || t.client?.company_name || "K").charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-indigo-600 transition-colors">
                          {t.author_name || t.client?.company_name || "Client Name"}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {t.author_position || (t.client?.company_name ? `Client at ${t.client.company_name}` : "Verified Client")}
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── SERVICES / PRICING PACKAGES SECTION (KEDUA TERAKHIR, DI ATAS CONTACT CTA) ─── */}
      {settings.services?.status === "visible" && (
        <section id="services" className="relative z-10 py-24 bg-slate-50 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <ScrollReveal variant="fade-down" delay={100} reAnimate={true}>
              <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
                  <Layers size={14} />
                  <span>SERVICES & PACKAGES</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                  {settings.services.section_title || "Paket Solusi Teknologi"}
                </h2>
                <p className="text-slate-600 text-sm sm:text-base">
                  {settings.services.section_description || "Layanan terstruktur yang dapat disesuaikan dengan skala dan target kebutuhan bisnis Anda."}
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
              {displayPackages.map((pkg, index) => {
                const isPopular = Boolean(pkg.is_popular);
                return (
                  <ScrollReveal key={pkg.id} variant="zoom-in" delay={150 + index * 150} reAnimate={true}>
                    <div
                      className={`interactive-card rounded-3xl p-8 transition-all duration-300 flex flex-col justify-between relative bg-white border h-full ${isPopular
                        ? "border-blue-500 shadow-xl shadow-blue-500/20 ring-2 ring-blue-500/40 md:-translate-y-2 hover:border-blue-400"
                        : "border-slate-200 shadow-md hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/10"
                        }`}
                    >
                      {isPopular && (
                        <div className="absolute -top-3.5 right-8 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-md animate-pulse">
                          RECOMMENDED
                        </div>
                      )}

                      <div className="space-y-6">
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${isPopular ? "bg-blue-50 text-blue-600 border border-blue-200" : "bg-slate-50 text-emerald-600 border border-slate-200"
                            }`}
                        >
                          {index === 0 && <Layers size={28} />}
                          {index === 1 && <Cpu size={28} />}
                          {index >= 2 && <Server size={28} />}
                        </div>

                        <div>
                          <h3 className="font-extrabold text-2xl text-slate-900 mb-2">{pkg.name}</h3>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{pkg.description}</p>
                        </div>

                        {/* Features List */}
                        <div className="space-y-3.5 pt-4 border-t border-slate-100">
                          {pkg.features?.map((feature, idx) => (
                            <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 font-medium">
                              <CheckCircle2
                                size={18}
                                className={`shrink-0 mt-0.5 ${isPopular ? "text-blue-600" : "text-emerald-600"}`}
                              />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-8 mt-auto">
                        <a
                          href="#contact"
                          className={`interactive-btn w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all ${isPopular
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/30"
                            : "bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 hover:border-slate-400"
                            }`}
                        >
                          <span>Select a Package</span>
                          <ArrowRight size={16} />
                        </a>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ─── CONTACT SECTION (TERAKHIR) ─── */}
      {settings.contact?.status === "visible" && (
        <section id="contact" className="relative z-10 py-24 bg-white border-t border-slate-100">
          <div className="max-w-6xl mx-auto px-6 lg:px-12">
            <div className="bg-slate-50 rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col lg:flex-row">

              {/* Left Contact Info */}
              <ScrollReveal variant="fade-left" delay={150} reAnimate={true} className="flex-1 flex flex-col w-full">
                <div className="h-full p-8 sm:p-12 bg-slate-50 flex flex-col justify-center space-y-8">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
                      <Send size={14} />
                      <span>CONTACT US</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
                      {settings.contact?.section_title || "Mari Berkolaborasi"}
                    </h2>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {settings.contact?.section_subtitle ||
                        "Hubungi tim kami untuk mendiskusikan kebutuhan arsitektur sistem, perangkat lunak, maupun solusi digital bisnis Anda."}
                    </p>
                  </div>

                  <div className="space-y-5 pt-2">

                    {/* Email Box */}
                    <a
                      href={`mailto:${settings.contact?.email || "contact@rineltech.com"}`}
                      className="interactive-card flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-sm transition-all group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Mail size={22} />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</p>
                        <p className="text-sm sm:text-base font-bold text-slate-900 truncate mt-0.5 group-hover:text-blue-600 transition-colors">
                          {settings.contact?.email || "contact@rineltech.com"}
                        </p>
                      </div>
                    </a>

                    {/* WhatsApp / Phone Box */}
                    <a
                      href={formatWaLink(settings.contact?.whatsapp_number)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="interactive-card flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 shadow-sm transition-all group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Phone size={22} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">WhatsApp / Telephone</p>
                        <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 group-hover:text-emerald-600 transition-colors">
                          +{settings.contact?.whatsapp_number || "628123456789"}
                        </p>
                      </div>
                    </a>

                    {/* Social Media Links */}
                    <div className="pt-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Social Media</p>
                      <div className="flex items-center gap-3">
                        <a
                          href={settings.contact?.linkedin_url || "https://linkedin.com/company/rineltech"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="interactive-btn flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-blue-500 shadow-sm text-xs font-bold active:scale-95 transition-all"
                        >
                          <LinkedinIcon className="text-blue-600" />
                          <span>LinkedIn</span>
                          <ExternalLink size={12} className="text-slate-400" />
                        </a>

                        <a
                          href={settings.contact?.instagram_url || "https://instagram.com/rineltech"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="interactive-btn flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-pink-500 shadow-sm text-xs font-bold active:scale-95 transition-all"
                        >
                          <InstagramIcon className="text-pink-600" />
                          <span>Instagram</span>
                          <ExternalLink size={12} className="text-slate-400" />
                        </a>
                      </div>
                    </div>

                  </div>
                </div>
              </ScrollReveal>

              {/* Right Message Form */}
              <ScrollReveal variant="fade-right" delay={300} reAnimate={true} className="flex-1 flex flex-col w-full">
                <div className="h-full p-8 sm:p-12 bg-white border-t lg:border-t-0 lg:border-l border-slate-200">
                  {contactSubmitted ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4 animate-in fade-in zoom-in-95 duration-300">
                      <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 animate-bounce" style={{ animationDuration: "2s" }}>
                        <CheckCircle2 size={36} />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900">Message Sent!</h3>
                      <p className="text-sm text-slate-600 max-w-md">
                        Thank you for contacting Rinel Tech Nusantara. Our team will respond to your message shortly.
                      </p>
                      <button
                        onClick={() => setContactSubmitted(false)}
                        className="interactive-btn px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl active:scale-95 transition-colors shadow-md"
                      >
                        Send Another Message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleFormSubmit} className="space-y-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          suppressHydrationWarning
                          value={contactFormData.name}
                          onChange={(e) => setContactFormData({ ...contactFormData, name: e.target.value })}
                          placeholder="Enter your name"
                          className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm text-slate-900 placeholder-slate-400 transition-all duration-300 hover:border-slate-300"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                          Company / Personal Email
                        </label>
                        <input
                          type="email"
                          required
                          suppressHydrationWarning
                          value={contactFormData.email}
                          onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                          placeholder="Enter your email address (e.g. name@domain.com)"
                          className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm text-slate-900 placeholder-slate-400 transition-all duration-300 hover:border-slate-300"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                          Message / Requirement Details
                        </label>
                        <textarea
                          rows={4}
                          required
                          suppressHydrationWarning
                          value={contactFormData.message}
                          onChange={(e) => setContactFormData({ ...contactFormData, message: e.target.value })}
                          placeholder="Describe your project or consulting needs..."
                          className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm text-slate-900 placeholder-slate-400 transition-all duration-300 resize-none hover:border-slate-300"
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingContact}
                        className="interactive-btn w-full py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 text-sm tracking-wide flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        {isSubmittingContact ? (
                          <>
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                            <span>Validating & Sending...</span>
                          </>
                        ) : (
                          <>
                            <span>Send Message</span>
                            <Send size={16} />
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              </ScrollReveal>

            </div>
          </div>
        </section>
      )}

      {/* ─── FOOTER ─── */}
      <PublicFooter settings={settings} />

    </div>
  );
}
