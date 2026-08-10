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
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white relative overflow-x-hidden">

      {/* Dynamic Background Glow Elements */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-600/15 blur-[130px] animate-pulse" />
        <div className="absolute top-[40%] -right-[15%] w-[45%] h-[45%] rounded-full bg-indigo-600/15 blur-[140px]" />
        <div className="absolute -bottom-[10%] left-[20%] w-[40%] h-[40%] rounded-full bg-emerald-600/10 blur-[120px]" />
      </div>

      {/* ─── HEADER / NAVBAR ─── */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">

          {/* Logo & Brand Name */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="relative overflow-hidden rounded-xl p-0.5 bg-gradient-to-tr from-blue-600 to-emerald-400 shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
              <img
                src="/images/logo.jpg"
                alt="Rinel Tech Logo"
                className="w-10 h-10 rounded-[10px] object-cover bg-slate-900"
              />
            </div>
            <div className="flex items-center tracking-tight font-black text-xl sm:text-2xl font-sans">
              <span className="text-[#2563EB] font-black">RINEL TECH</span>
              <span className="text-[#84CC16] font-black ml-2">NUSANTARA</span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-300">
            <Link href="/" className="hover:text-blue-400 transition-colors py-1">
              Home
            </Link>
            <Link href="/blogs" className="hover:text-blue-400 transition-colors py-1">
              Blogs
            </Link>
            <Link href="/portfolio" className="hover:text-blue-400 transition-colors py-1">
              Portfolio
            </Link>
            <Link href="/clients" className="hover:text-blue-400 transition-colors py-1">
              Clients
            </Link>
            <Link href="/services" className="hover:text-blue-400 transition-colors py-1">
              Services
            </Link>
            <Link href="/contact" className="hover:text-blue-400 transition-colors py-1">
              Contact
            </Link>
          </nav>

          {/* Right Action Button */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/contact"
              className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-md shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all duration-300"
            >
              <span>Konsultasi Proyek</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800/60 transition-colors"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-800 bg-slate-900/95 backdrop-blur-2xl px-6 py-5 space-y-4 animate-in slide-in-from-top-4 duration-300">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block font-semibold text-white hover:text-blue-400">
              Home
            </Link>
            <Link href="/blogs" onClick={() => setMobileMenuOpen(false)} className="block font-medium text-slate-300 hover:text-blue-400">
              Blogs
            </Link>
            <Link href="/portfolio" onClick={() => setMobileMenuOpen(false)} className="block font-medium text-slate-300 hover:text-blue-400">
              Portfolio
            </Link>
            <Link href="/clients" onClick={() => setMobileMenuOpen(false)} className="block font-medium text-slate-300 hover:text-blue-400">
              Clients
            </Link>
            <Link href="/services" onClick={() => setMobileMenuOpen(false)} className="block font-medium text-slate-300 hover:text-blue-400">
              Services
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="block font-medium text-slate-300 hover:text-blue-400">
              Contact
            </Link>
            <div className="pt-2">
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-md"
              >
                <span>Konsultasi Proyek</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ─── HERO SECTION ─── */}
      {settings.hero?.status === "visible" && (
        <section id="hero" className="relative z-10 px-6 lg:px-12 py-20 lg:py-32 max-w-7xl mx-auto overflow-hidden">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">

            {/* Left Hero Text */}
            <div className="flex-1 space-y-8 text-center lg:text-left">

              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold tracking-wide uppercase">
                <Sparkles size={14} className="animate-spin text-blue-400" style={{ animationDuration: "6s" }} />
                <span>RINEL TECH NUSANTARA • DIGITAL INNOVATION</span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.12]">
                {settings.hero.headline || "Solusi Teknologi Terintegrasi untuk Masa Depan Digital Anda"}
              </h1>

              {/* Subheadline */}
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl font-normal mx-auto lg:mx-0">
                {settings.hero.subheadline ||
                  "Mendorong inovasi bisnis melalui pengembangan perangkat lunak, infrastruktur TI yang handal, dan transformasi digital menyeluruh dengan keahlian teknis terdepan."}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#portfolio"
                  className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 hover:-translate-y-0.5 flex items-center gap-2 group"
                >
                  <span>View Portfolio</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </a>

                <a
                  href={settings.hero.cta_link || "#contact"}
                  className="px-8 py-4 bg-slate-900/90 border border-slate-700 text-slate-100 font-bold rounded-xl hover:bg-slate-800 hover:border-slate-600 transition-all duration-300 shadow-sm flex items-center gap-2"
                >
                  <MessageSquare size={18} className="text-blue-400" />
                  <span>{settings.hero.cta_text || "Hubungi Kami"}</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 text-left">
                <div className="flex items-center gap-2.5">
                  <Shield size={18} className="text-emerald-400 shrink-0" />
                  <span className="text-xs font-semibold text-slate-400">Enterprise Security</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Cpu size={18} className="text-blue-400 shrink-0" />
                  <span className="text-xs font-semibold text-slate-400">High Scalability</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock size={18} className="text-indigo-400 shrink-0" />
                  <span className="text-xs font-semibold text-slate-400">24/7 SLA Support</span>
                </div>
              </div>
            </div>

            {/* Right Presentation Image Card */}
            <div className="flex-1 w-full relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900/80 backdrop-blur-xl group">
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 via-transparent to-emerald-500/10 opacity-60 group-hover:opacity-80 transition-opacity" />
                <img
                  src={
                    settings.hero.background_url ||
                    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800"
                  }
                  alt="Solusi Teknologi Rinel Tech"
                  className="w-full h-[380px] sm:h-[480px] object-cover group-hover:scale-105 transition-transform duration-700"
                />

                {/* Floating Metric Badge */}
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                      <Award size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Top Rated Tech Partner</p>
                      <p className="text-[11px] text-slate-400">Pengembangan Software & Cloud Solutions</p>
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-1 text-amber-400 text-xs font-bold">
                    <Star size={16} fill="currentColor" />
                    <span>5.0</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>
      )}

      {/* ─── ABOUT SECTION ─── */}
      {settings.about?.status === "visible" && (
        <section id="about" className="relative z-10 py-24 bg-slate-900/60 border-y border-slate-800/80">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">

            <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

              {/* Left Image */}
              <div className="flex-1 w-full relative">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900 group">
                  <img
                    src={
                      settings.about.image_url ||
                      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800"
                    }
                    alt="PT Rinel Tech Nusantara Team"
                    className="w-full h-[380px] sm:h-[460px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                </div>
              </div>

              {/* Right Content */}
              <div className="flex-1 space-y-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-3">
                    <Building2 size={14} />
                    <span>ABOUT US</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                    Rinel Tech Nusantara
                  </h2>
                </div>

                <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                  {settings.about.description ||
                    "Sebagai penyedia teknologi terkemuka, kami berkomitmen untuk memberikan solusi TI yang inovatif, andal, dan dapat diandalkan untuk berbagai sektor industri. Dengan pengalaman bertahun-tahun, tim ahli kami merancang arsitektur sistem yang mengoptimalkan efisiensi operasional dan mempercepat pertumbuhan bisnis klien kami di era digital."}
                </p>

                {/* Visi & Misi Cards if configured */}
                {(settings.about.vision || settings.about.mission) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {settings.about.vision && (
                      <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                        <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
                          <Compass size={18} />
                          <span>Visi</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{settings.about.vision}</p>
                      </div>
                    )}

                    {settings.about.mission && (
                      <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                          <Target size={18} />
                          <span>Misi</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{settings.about.mission}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Dynamic Counter Metrics */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800">
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                    <p className="text-2xl sm:text-3xl font-black text-blue-400">
                      {settings.about.experience_years ?? 5}+
                    </p>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
                      Tahun Pengalaman
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                    <p className="text-2xl sm:text-3xl font-black text-emerald-400">
                      {settings.about.project_count ?? 50}+
                    </p>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
                      Proyek Selesai
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                    <p className="text-2xl sm:text-3xl font-black text-indigo-400">
                      {settings.about.client_count ?? 20}+
                    </p>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
                      Klien Puas
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </section>
      )}

      {/* ─── PORTFOLIO SECTION ─── */}
      {settings.portfolio?.status === "visible" && (
        <section id="portfolio" className="relative z-10 py-24 bg-slate-900/40 border-t border-slate-800/80">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <Briefcase size={14} />
                <span>OUR WORK</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                {settings.portfolio.section_title || "Flagship Project Portfolio"}
              </h2>
              <p className="text-slate-400 text-sm sm:text-base">
                {settings.portfolio.section_description ||
                  "Kumpulan solusi teknologi yang telah kami implementasikan untuk membantu transformasi operasional klien kami."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayProjects.map((project) => (
                <div
                  key={project.id}
                  className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 hover:border-slate-700 shadow-lg hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 group flex flex-col"
                >
                  <div className="aspect-[16/10] bg-slate-800 overflow-hidden relative">
                    {project.thumbnail_url ? (
                      <img
                        src={project.thumbnail_url}
                        alt={project.project_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500 font-medium">
                        Rinel Tech Project
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80" />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-2.5">
                        {project.categories && project.categories.length > 0 ? (
                          project.categories.map((cat) => (
                            <span
                              key={cat.id}
                              className="inline-block text-xs font-semibold text-blue-400 px-2.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20"
                            >
                              {cat.name}
                            </span>
                          ))
                        ) : (
                          <span className="inline-block text-xs font-semibold text-blue-400 px-2.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20">
                            Software Solution
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-white text-xl leading-snug group-hover:text-blue-400 transition-colors">
                        {project.project_name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                        {project.short_description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── TESTIMONIALS SECTION ─── */}
      {settings.testimonials?.status === "visible" && (
        <section id="testimonials" className="relative z-10 py-24 border-t border-slate-800/80">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                <Users size={14} />
                <span>CLIENT TESTIMONIALS</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                {settings.testimonials.section_title || "Apa Kata Klien Kami"}
              </h2>
              {settings.testimonials.section_description && (
                <p className="text-slate-400 text-sm sm:text-base">
                  {settings.testimonials.section_description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {displayTestimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-slate-900/90 p-8 rounded-3xl border border-slate-800 shadow-md hover:shadow-xl hover:border-slate-700 transition-all duration-300 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} size={18} fill="currentColor" />
                      ))}
                    </div>
                    <p className="text-slate-300 text-sm sm:text-base italic leading-relaxed">
                      "{t.content}"
                    </p>
                  </div>

                  <div className="flex items-center gap-4 pt-4 border-t border-slate-800">
                    <div className="w-12 h-12 rounded-full bg-slate-800 overflow-hidden shrink-0 border border-slate-700">
                      {t.avatar_url ? (
                        <img src={t.avatar_url} alt={t.author_name || "Client Avatar"} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-blue-600/30 text-blue-400 font-bold text-sm">
                          {(t.author_name || t.client?.company_name || "K").charAt(0)}
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm sm:text-base">
                        {t.author_name || t.client?.company_name || "Client Name"}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {t.author_position || (t.client?.company_name ? `Client at ${t.client.company_name}` : "Verified Client")}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── SERVICES / PRICING PACKAGES SECTION (KEDUA TERAKHIR, DI ATAS CONTACT CTA) ─── */}
      {settings.services?.status === "visible" && (
        <section id="services" className="relative z-10 py-24 bg-slate-900/40 border-t border-slate-800/80">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider">
                <Layers size={14} />
                <span>SERVICES & PACKAGES</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                {settings.services.section_title || "Paket Solusi Teknologi"}
              </h2>
              <p className="text-slate-400 text-sm sm:text-base">
                {settings.services.section_description || "Layanan terstruktur yang dapat disesuaikan dengan skala dan target kebutuhan bisnis Anda."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
              {displayPackages.map((pkg, index) => {
                const isPopular = pkg.is_popular || index === 1;
                return (
                  <div
                    key={pkg.id}
                    className={`rounded-3xl p-8 transition-all duration-300 flex flex-col justify-between relative bg-slate-900/80 border ${isPopular
                      ? "border-blue-500 shadow-2xl shadow-blue-500/15 ring-2 ring-blue-500/30 md:-translate-y-2"
                      : "border-slate-800 shadow-lg hover:border-slate-700"
                      }`}
                  >
                    {isPopular && (
                      <div className="absolute -top-3.5 right-8 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-md">
                        RECOMMENDED
                      </div>
                    )}

                    <div className="space-y-6">
                      <div
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center ${isPopular ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" : "bg-slate-800 text-emerald-400 border border-slate-700"
                          }`}
                      >
                        {index === 0 && <Layers size={28} />}
                        {index === 1 && <Cpu size={28} />}
                        {index >= 2 && <Server size={28} />}
                      </div>

                      <div>
                        <h3 className="font-extrabold text-2xl text-white mb-2">{pkg.name}</h3>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{pkg.description}</p>
                      </div>

                      {/* Features List */}
                      <div className="space-y-3.5 pt-4 border-t border-slate-800">
                        {pkg.features?.map((feature, idx) => (
                          <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-300 font-medium">
                            <CheckCircle2
                              size={18}
                              className={`shrink-0 mt-0.5 ${isPopular ? "text-blue-400" : "text-emerald-400"}`}
                            />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-8 mt-auto">
                      <a
                        href="#contact"
                        className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${isPopular
                          ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30"
                          : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                          }`}
                      >
                        <span>Select a Package</span>
                        <ArrowRight size={16} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ─── CONTACT SECTION (TERAKHIR) ─── */}
      {settings.contact?.status === "visible" && (
        <section id="contact" className="relative z-10 py-24 bg-slate-900/60 border-t border-slate-800/80">
          <div className="max-w-6xl mx-auto px-6 lg:px-12">
            <div className="bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col lg:flex-row">

              {/* Left Contact Info (NO ADDRESS BOX, Email, Phone/WhatsApp, Social Media) */}
              <div className="flex-1 p-8 sm:p-12 bg-slate-900/90 flex flex-col justify-center space-y-8">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-3">
                    <Send size={14} />
                    <span>CONTACT US</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
                    {settings.contact?.section_title || "Mari Berkolaborasi"}
                  </h2>
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                    {settings.contact?.section_subtitle ||
                      "Hubungi tim kami untuk mendiskusikan kebutuhan arsitektur sistem, perangkat lunak, maupun solusi digital bisnis Anda."}
                  </p>
                </div>

                <div className="space-y-5 pt-2">

                  {/* Email Box */}
                  <a
                    href={`mailto:${settings.contact?.email || "contact@rineltech.com"}`}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 hover:bg-slate-800 hover:border-blue-500/50 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Mail size={22} />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</p>
                      <p className="text-sm sm:text-base font-bold text-white truncate mt-0.5 group-hover:text-blue-400 transition-colors">
                        {settings.contact?.email || "contact@rineltech.com"}
                      </p>
                    </div>
                  </a>

                  {/* WhatsApp / Phone Box */}
                  <a
                    href={formatWaLink(settings.contact?.whatsapp_number)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 hover:bg-slate-800 hover:border-emerald-500/50 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Phone size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">WhatsApp / Telephone</p>
                      <p className="text-sm sm:text-base font-bold text-white mt-0.5 group-hover:text-emerald-400 transition-colors">
                        +{settings.contact?.whatsapp_number || "628123456789"}
                      </p>
                    </div>
                  </a>

                  {/* Social Media Links */}
                  <div className="pt-2">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Social Media</p>
                    <div className="flex items-center gap-3">
                      <a
                        href={settings.contact?.linkedin_url || "https://linkedin.com/company/rineltech"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:text-white hover:border-blue-500 text-xs font-bold transition-all"
                      >
                        <LinkedinIcon className="text-blue-400" />
                        <span>LinkedIn</span>
                        <ExternalLink size={12} className="text-slate-400" />
                      </a>

                      <a
                        href={settings.contact?.instagram_url || "https://instagram.com/rineltech"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:text-white hover:border-pink-500 text-xs font-bold transition-all"
                      >
                        <InstagramIcon className="text-pink-400" />
                        <span>Instagram</span>
                        <ExternalLink size={12} className="text-slate-400" />
                      </a>
                    </div>
                  </div>

                </div>
              </div>

              {/* Right Message Form */}
              <div className="flex-1 p-8 sm:p-12 bg-slate-950/80 border-t lg:border-t-0 lg:border-l border-slate-800">
                {contactSubmitted ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                      <CheckCircle2 size={36} />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Message Sent!</h3>
                    <p className="text-sm text-slate-400 max-w-md">
                      Thank you for contacting Rinel Tech Nusantara. Our team will respond to your message shortly.
                    </p>
                    <button
                      onClick={() => setContactSubmitted(false)}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-colors shadow-md"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactFormData.name}
                        onChange={(e) => setContactFormData({ ...contactFormData, name: e.target.value })}
                        placeholder="Enter your name"
                        className="w-full px-4 py-3.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm text-white placeholder-slate-500 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Company / Personal Email
                      </label>
                      <input
                        type="email"
                        required
                        value={contactFormData.email}
                        onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                        placeholder="Enter your email address (e.g. name@domain.com)"
                        className="w-full px-4 py-3.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm text-white placeholder-slate-500 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Message / Requirement Details
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={contactFormData.message}
                        onChange={(e) => setContactFormData({ ...contactFormData, message: e.target.value })}
                        placeholder="Describe your project or consulting needs..."
                        className="w-full px-4 py-3.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm text-white placeholder-slate-500 transition-all resize-none"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingContact}
                      className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 text-sm tracking-wide flex items-center justify-center gap-2 disabled:opacity-50"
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

            </div>
          </div>
        </section>
      )}

      {/* ─── PROFESSIONAL ENTERPRISE FOOTER ─── */}
      <footer className="relative z-10 bg-slate-950 border-t border-slate-800/80 pt-16 pb-8 px-6 lg:px-12 text-slate-400 text-sm">
        <div className="max-w-7xl mx-auto">

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">

            {/* Col 1: Brand & Description (Spans 2 cols on LG) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src="/images/logo.jpg"
                  alt="Rinel Tech Logo"
                  className="w-10 h-10 rounded-xl object-cover border border-slate-700 shadow-md"
                />
                <div className="flex items-center tracking-tight font-black text-xl font-sans">
                  <span className="text-[#2563EB] font-black">RINEL TECH</span>
                  <span className="text-[#84CC16] font-black ml-2">NUSANTARA</span>
                </div>
              </div>

              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm">
                Rinel Tech Nusantara is a trusted provider of digital transformation services, enterprise software developer, and cloud infrastructure architect in Indonesia.
              </p>

              <div className="flex items-center gap-3 pt-2">
                <a
                  href={settings.contact?.linkedin_url || "https://linkedin.com/company/rineltech"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500 hover:bg-blue-600/10 transition-all"
                  aria-label="LinkedIn"
                >
                  <LinkedinIcon className="w-4 h-4 text-blue-400" />
                </a>
                <a
                  href={settings.contact?.instagram_url || "https://instagram.com/rineltech"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-pink-500 hover:bg-pink-600/10 transition-all"
                  aria-label="Instagram"
                >
                  <InstagramIcon className="w-4 h-4 text-pink-400" />
                </a>
                <a
                  href={`mailto:${settings.contact?.email || "contact@rineltech.com"}`}
                  className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-emerald-500 hover:bg-emerald-600/10 transition-all"
                  aria-label="Email"
                >
                  <Mail size={16} className="text-emerald-400" />
                </a>
                <a
                  href={formatWaLink(settings.contact?.whatsapp_number)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-green-500 hover:bg-green-600/10 transition-all"
                  aria-label="WhatsApp"
                >
                  <Phone size={16} className="text-green-400" />
                </a>
              </div>
            </div>

            {/* Col 2: Navigasi Cepat */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Main Navigation</h4>
              <ul className="space-y-2.5 text-xs font-medium">
                <li><Link href="/" className="hover:text-blue-400 transition-colors">Home</Link></li>
                <li><Link href="/blogs" className="hover:text-blue-400 transition-colors">Blogs</Link></li>
                <li><Link href="/portfolio" className="hover:text-blue-400 transition-colors">Portfolio</Link></li>
                <li><Link href="/clients" className="hover:text-blue-400 transition-colors">Clients & Testimonials</Link></li>
                <li><Link href="/services" className="hover:text-blue-400 transition-colors">Services & Packages</Link></li>
                <li><Link href="/contact" className="hover:text-blue-400 transition-colors">Contact</Link></li>
              </ul>
            </div>

            {/* Col 3: Layanan Spesialis */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Solusi Teknologi</h4>
              <ul className="space-y-2.5 text-xs font-medium">
                <li><span className="hover:text-blue-400 transition-colors cursor-pointer">Software Engineering</span></li>
                <li><span className="hover:text-blue-400 transition-colors cursor-pointer">Cloud & Infrastructure</span></li>
                <li><span className="hover:text-blue-400 transition-colors cursor-pointer">System Integration</span></li>
                <li><span className="hover:text-blue-400 transition-colors cursor-pointer">Cyber Security & Audit</span></li>
                <li><span className="hover:text-blue-400 transition-colors cursor-pointer">Digital Transformation</span></li>
              </ul>
            </div>

            {/* Col 4: Informasi Kontak */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Kontak Perusahaan</h4>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="text-slate-400 font-semibold">Email:</p>
                  <a href={`mailto:${settings.contact?.email || "contact@rineltech.com"}`} className="text-slate-300 hover:text-blue-400 transition-colors font-medium">
                    {settings.contact?.email || "contact@rineltech.com"}
                  </a>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold">WhatsApp / Telephone:</p>
                  <a href={formatWaLink(settings.contact?.whatsapp_number)} target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-emerald-400 transition-colors font-medium">
                    +{settings.contact?.whatsapp_number || "628123456789"}
                  </a>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold">Operating Hours:</p>
                  <p className="text-slate-300 font-medium">Monday - Friday, 08:00 - 17:00 WIB</p>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Copyright Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>&copy; {new Date().getFullYear()} Rinel Tech Nusantara. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <span className="hover:text-slate-300 transition-colors cursor-pointer">Privacy Policy</span>
              <span className="hover:text-slate-300 transition-colors cursor-pointer">Terms & Conditions</span>
              <span className="hover:text-slate-300 transition-colors cursor-pointer">Security Data</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
