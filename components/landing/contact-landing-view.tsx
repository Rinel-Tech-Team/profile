"use client";

import React, { useState } from "react";
import type { HomeSettings } from "@/core/types/home";
import {
  Send,
  Mail,
  Phone,
  ArrowRight,
  Menu,
  X,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { PublicHeader } from "@/components/landing/public-header";
import { PublicFooter } from "@/components/landing/public-footer";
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
    <div className="min-h-screen bg-slate-950 animate-gradient-mesh text-slate-100 font-sans selection:bg-blue-600 selection:text-white relative overflow-x-hidden">
      
      {/* Background Animated Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full bg-gradient-to-br from-blue-600/25 to-cyan-500/15 blur-[130px] animate-float-slow" />
        <div className="absolute top-[25%] -right-[15%] w-[50%] h-[50%] rounded-full bg-gradient-to-bl from-emerald-500/20 to-teal-600/15 blur-[140px] animate-float-medium" />
        <div className="absolute -bottom-[10%] left-[20%] w-[45%] h-[45%] rounded-full bg-gradient-to-tr from-indigo-500/20 to-violet-600/15 blur-[130px] animate-pulse-glow" />
      </div>

      {/* ─── HEADER / NAVBAR ─── */}
      <PublicHeader activePage="contact" />

      {/* ─── CONTACT SECTION CONTENT ─── */}
      <main className="relative z-10 pt-28 pb-16 sm:pt-32 sm:pb-24">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          
          <div className="text-center mb-12 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider">
              <Send size={14} />
              <span>HUBUNGI KAMI</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
              {settings.contact?.section_title || "Mari Berkolaborasi"}
            </h1>
            <p className="text-slate-300 text-base max-w-2xl mx-auto leading-relaxed">
              {settings.contact?.section_subtitle ||
                "Hubungi tim kami untuk mendiskusikan kebutuhan arsitektur sistem, perangkat lunak, maupun solusi digital bisnis Anda."}
            </p>
          </div>

          <div className="bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col lg:flex-row">
            
            {/* Left Contact Info */}
            <div className="flex-1 p-8 sm:p-12 bg-slate-900/90 flex flex-col justify-center space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Informasi Kontak
                </h2>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Tim konsultan dan insinyur kami siap memberikan konsultasi terbaik sesuai skala bisnis Anda.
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
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Utama</p>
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
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">WhatsApp / Telepon</p>
                    <p className="text-sm sm:text-base font-bold text-white mt-0.5 group-hover:text-emerald-400 transition-colors">
                      +{settings.contact?.whatsapp_number || "628123456789"}
                    </p>
                  </div>
                </a>

                {/* Social Media Links */}
                <div className="pt-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Media Sosial</p>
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
                  <h3 className="text-2xl font-bold text-white">Pesan Terkirim!</h3>
                  <p className="text-sm text-slate-400 max-w-md">
                    Terima kasih telah menghubungi Rinel Tech Nusantara. Tim kami akan segera menanggapi pesan Anda.
                  </p>
                  <button
                    onClick={() => setContactSubmitted(false)}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-colors shadow-md"
                  >
                    Kirim Pesan Lain
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      value={contactFormData.name}
                      onChange={(e) => setContactFormData({ ...contactFormData, name: e.target.value })}
                      placeholder="Masukkan nama Anda"
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm text-white placeholder-slate-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Email Perusahaan / Pribadi
                    </label>
                    <input
                      type="email"
                      required
                      value={contactFormData.email}
                      onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                      placeholder="email@perusahaan.com (contoh: nama@domain.com)"
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-900 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm text-white placeholder-slate-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Pesan / Detail Kebutuhan
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={contactFormData.message}
                      onChange={(e) => setContactFormData({ ...contactFormData, message: e.target.value })}
                      placeholder="Jelaskan kebutuhan proyek atau konsultasi Anda..."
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
                        <span>Memverifikasi & Mengirim...</span>
                      </>
                    ) : (
                      <>
                        <span>Kirim Pesan</span>
                        <Send size={16} />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* ─── FOOTER ─── */}
      <PublicFooter settings={settings} />

    </div>
  );
}
