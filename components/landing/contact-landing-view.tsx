"use client";

import React, { useState } from "react";
import type { HomeSettings } from "@/core/types/home";
import {
  Send,
  Mail,
  Phone,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Clock,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Building,
} from "lucide-react";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { sendContactMessageAction } from "@/core/actions/contact";

function formatWaLink(phoneNum?: string): string {
  if (!phoneNum) return "https://wa.me/628123456789";
  const cleaned = phoneNum.replace(/\D/g, "");
  return `https://wa.me/${cleaned}`;
}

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

export function ContactLandingView({
  settings,
}: {
  settings: HomeSettings;
}) {
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactFormData, setContactFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleFormSubmit = async (e: React.FormEvent) => {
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
    toast.success("Pesan Anda telah berhasil dikirim!");
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-600 selection:text-white relative overflow-x-hidden flex flex-col justify-between">
      
      {/* ─── HEADER / NAVBAR ─── */}
      <PublicHeader activePage="contact" />

      {/* ─── MAIN CONTACT CONTENT ─── */}
      <main className="relative z-10 pt-28 pb-16 sm:pt-32 sm:pb-24 flex-1">
        <div className="max-w-6xl mx-auto px-6 lg:px-12 space-y-16">
          
          {/* ─── 1. HERO TITLE SECTION ─── */}
          <ScrollReveal variant="fade-down" delay={50} reAnimate={false}>
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-extrabold uppercase tracking-wider shadow-2xs">
                <Sparkles size={14} className="text-blue-600 animate-pulse" />
                <span>Konsultasi & Inquiry Proyek</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {settings.contact?.section_title || "Mari Berkolaborasi Bersama Rinel Tech"}
              </h1>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
                {settings.contact?.section_subtitle ||
                  "Hubungi tim konsultan kami untuk berdiskusi mengenai spesifikasi sistem, pengembangan aplikasi, hingga transformasi digital perusahaan Anda."}
              </p>
            </div>
          </ScrollReveal>

          {/* ─── 2. CONTACT CARD GRID (WHITE MODERN ENTERPRISE STYLE) ─── */}
          <ScrollReveal variant="fade-up" delay={100} reAnimate={false}>
            <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col lg:flex-row transition-all duration-300">
              
              {/* Left Contact Information */}
              <div className="flex-1 p-8 sm:p-12 bg-slate-50/70 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col justify-between space-y-8">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-100 text-blue-700 text-[11px] font-extrabold uppercase">
                    <Building size={14} />
                    <span>Kantor & Layanan Resmi</span>
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    Informasi Kontak Lengkap
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    Tim insinyur dan technical architect kami selalu siap membantu memberikan konsultasi arsitektur terbaik.
                  </p>
                </div>

                <div className="space-y-4">
                  
                  {/* Email Box */}
                  <a
                    href={`mailto:${settings.contact?.email || "contact@rineltech.com"}`}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-xl hover:border-blue-400 transition-all duration-300 group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                      <Mail size={22} />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Email Direct</p>
                      <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate mt-0.5 group-hover:text-blue-600 transition-colors">
                        {settings.contact?.email || "contact@rineltech.com"}
                      </p>
                    </div>
                  </a>

                  {/* WhatsApp Box */}
                  <a
                    href={formatWaLink(settings.contact?.whatsapp_number)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-xl hover:border-emerald-400 transition-all duration-300 group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                      <Phone size={22} />
                    </div>
                    <div>
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">WhatsApp Fast Response</p>
                      <p className="text-xs sm:text-sm font-extrabold text-slate-900 mt-0.5 group-hover:text-emerald-600 transition-colors">
                        +{settings.contact?.whatsapp_number || "628123456789"}
                      </p>
                    </div>
                  </a>

                  {/* Operational Hours & SLA */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-1">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1">
                        <Clock size={12} className="text-blue-600" /> Jam Operasional
                      </span>
                      <p className="font-extrabold text-slate-800 text-[11px]">Senin - Jumat: 08:00 - 17:00 WIB</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-1">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1">
                        <ShieldCheck size={12} className="text-emerald-600" /> Response Time SLA
                      </span>
                      <p className="font-extrabold text-slate-800 text-[11px]">&lt; 24 Jam Kerja</p>
                    </div>
                  </div>

                  {/* Social Media Links */}
                  <div className="pt-2">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5">
                      Kunjungi Media Sosial Kami
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={settings.contact?.linkedin_url || "https://linkedin.com/company/rineltech"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                      >
                        <LinkedinIcon className="text-blue-600" />
                        <span>LinkedIn</span>
                        <ExternalLink size={12} className="text-slate-400" />
                      </a>

                      <a
                        href={settings.contact?.instagram_url || "https://instagram.com/rineltech"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-pink-600 hover:border-pink-300 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                      >
                        <InstagramIcon className="text-pink-600" />
                        <span>Instagram</span>
                        <ExternalLink size={12} className="text-slate-400" />
                      </a>
                    </div>
                  </div>

                </div>
              </div>

              {/* Right Form Message Panel */}
              <div className="flex-1 p-8 sm:p-12 bg-white flex flex-col justify-center">
                {contactSubmitted ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4 animate-fade-in">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 shadow-sm">
                      <CheckCircle2 size={36} />
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-900">Pesan Terkirim!</h3>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
                      Terima kasih telah menghubungi Rinel Tech Nusantara. Tim konsultan kami akan memproses dan merespons pesan Anda segera.
                    </p>
                    <button
                      onClick={() => setContactSubmitted(false)}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      Kirim Pesan Lain
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-5">
                    <div className="border-b border-slate-100 pb-4">
                      <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                        <MessageSquare className="text-blue-600" size={20} />
                        <span>Kirim Pesan / Inquiry</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Isi formulir di bawah ini untuk konsultasi awal mengenai kebutuhan proyek Anda.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Nama Lengkap *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactFormData.name}
                        onChange={(e) => setContactFormData({ ...contactFormData, name: e.target.value })}
                        placeholder="Contoh: Budi Santoso"
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none text-xs sm:text-sm text-slate-900 placeholder-slate-400 font-medium transition-all duration-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Email Perusahaan / Pribadi *
                      </label>
                      <input
                        type="email"
                        required
                        value={contactFormData.email}
                        onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                        placeholder="email@perusahaan.com (contoh: nama@domain.com)"
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none text-xs sm:text-sm text-slate-900 placeholder-slate-400 font-medium transition-all duration-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Pesan / Detail Kebutuhan Proyek *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={contactFormData.message}
                        onChange={(e) => setContactFormData({ ...contactFormData, message: e.target.value })}
                        placeholder="Jelaskan secara singkat alur fitur atau tujuan proyek digital Anda..."
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-none text-xs sm:text-sm text-slate-900 placeholder-slate-400 font-medium transition-all duration-200 resize-none"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingContact}
                      className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-2xl transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSubmittingContact ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                          <span>Memverifikasi & Mengirim...</span>
                        </>
                      ) : (
                        <>
                          <span>Kirim Pesan</span>
                          <Send size={15} />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>

            </div>
          </ScrollReveal>

        </div>
      </main>

      {/* ─── FOOTER ─── */}
      <PublicFooter settings={settings} />

    </div>
  );
}
