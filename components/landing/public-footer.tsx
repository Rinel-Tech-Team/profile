"use client";

import React from "react";
import Link from "next/link";
import { Mail, Phone, ExternalLink } from "lucide-react";
import type { HomeSettings } from "@/core/types/home";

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

export function PublicFooter({ settings }: { settings?: HomeSettings }) {
  return (
    <footer className="relative z-10 bg-slate-950 border-t border-slate-800/80 pt-16 pb-8 px-6 lg:px-12 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">
          
          {/* Col 1: Brand & Description */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo-2.png"
                alt="Rinel Tech Nusantara Logo"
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
                href={settings?.contact?.linkedin_url || "https://linkedin.com/company/rineltech"}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500 hover:bg-blue-600/10 transition-all"
                aria-label="LinkedIn"
              >
                <LinkedinIcon className="w-4 h-4 text-blue-400" />
              </a>
              <a
                href={settings?.contact?.instagram_url || "https://instagram.com/rineltech"}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-pink-500 hover:bg-pink-600/10 transition-all"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-4 h-4 text-pink-400" />
              </a>
              <a
                href={`mailto:${settings?.contact?.email || "contact@rineltech.com"}`}
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-emerald-500 hover:bg-emerald-600/10 transition-all"
                aria-label="Email"
              >
                <Mail size={16} className="text-emerald-400" />
              </a>
              <a
                href={formatWaLink(settings?.contact?.whatsapp_number)}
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

          {/* Col 3: Solusi Teknologi */}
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
                <a href={`mailto:${settings?.contact?.email || "contact@rineltech.com"}`} className="text-slate-300 hover:text-blue-400 transition-colors font-medium">
                  {settings?.contact?.email || "contact@rineltech.com"}
                </a>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">WhatsApp / Telephone:</p>
                <a href={formatWaLink(settings?.contact?.whatsapp_number)} target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-emerald-400 transition-colors font-medium">
                  +{settings?.contact?.whatsapp_number || "628123456789"}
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
  );
}
