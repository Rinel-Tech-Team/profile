"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";

interface PublicHeaderProps {
  activePage?: "home" | "blogs" | "portfolio" | "clients" | "services" | "contact";
  isPreview?: boolean;
}

export function PublicHeader({ activePage = "home", isPreview = false }: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isHomeTop = activePage === "home" && !isScrolled;

  const getNavLinkClass = (page: string) => {
    const isCurrent = activePage === page;
    if (isHomeTop) {
      if (isCurrent) {
        return "text-blue-400 font-bold border-b-2 border-blue-400 py-1 transition-all";
      }
      return "text-slate-200 font-medium hover:text-white py-1 transition-all duration-200";
    }
    if (isCurrent) {
      return "text-blue-600 font-bold border-b-2 border-blue-600 py-1 transition-all";
    }
    return "text-slate-600 font-medium hover:text-blue-600 py-1 transition-all duration-200";
  };

  const getMobileLinkClass = (page: string) => {
    const isCurrent = activePage === page;
    if (isHomeTop) {
      if (isCurrent) {
        return "block font-bold text-blue-400 text-base py-1";
      }
      return "block font-medium text-slate-200 hover:text-white text-base py-1 transition-colors";
    }
    if (isCurrent) {
      return "block font-bold text-blue-600 text-base py-1";
    }
    return "block font-medium text-slate-600 hover:text-blue-600 text-base py-1 transition-colors";
  };

  return (
    <header
      className={`${
        isPreview ? "absolute" : "fixed"
      } top-0 inset-x-0 z-50 transition-all duration-300 ${
        isHomeTop
          ? "bg-gradient-to-b from-slate-950/80 via-slate-950/40 to-transparent border-b border-transparent py-1"
          : "bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-sm py-0"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        {/* Logo & Brand Name */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative overflow-hidden p-0.5 group-hover:scale-105 transition-transform duration-300">
            <img
              src="/images/logo-2-remove-background.png"
              alt="Rinel Tech Nusantara Logo"
              className="w-10 h-10 object-contain drop-shadow-md"
            />
          </div>
          <div className="flex flex-col font-bold leading-tight justify-center">
            <span
              className={`uppercase tracking-wide text-xs sm:text-sm font-black transition-colors ${
                isHomeTop ? "text-blue-400" : "text-[#2563EB]"
              }`}
            >
              Rinel Tech
            </span>
            <span
              className={`uppercase tracking-wide text-[10px] sm:text-xs font-black transition-colors ${
                isHomeTop ? "text-lime-400" : "text-[#84CC16]"
              }`}
            >
              Nusantara
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm">
          <Link href="/" className={getNavLinkClass("home")}>
            Home
          </Link>
          <Link href="/blogs" className={getNavLinkClass("blogs")}>
            Blogs
          </Link>
          <Link href="/portfolio" className={getNavLinkClass("portfolio")}>
            Portfolio
          </Link>
          <Link href="/clients" className={getNavLinkClass("clients")}>
            Clients
          </Link>
          <Link href="/services" className={getNavLinkClass("services")}>
            Services
          </Link>
          <Link href="/contact" className={getNavLinkClass("contact")}>
            Contact
          </Link>
        </nav>

        {/* Right Action Button - Consistent across all pages */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/contact"
            className="interactive-btn relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-bold text-sm shadow-md shadow-blue-500/25 hover:shadow-blue-500/40 active:scale-95 transition-all duration-300 group cursor-pointer"
          >
            <span>Project Consultation</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`md:hidden p-2 rounded-lg transition-colors ${
            isHomeTop
              ? "text-white hover:bg-white/10"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden border-b px-6 py-5 space-y-4 animate-in slide-in-from-top-4 duration-300 shadow-xl ${
            isHomeTop
              ? "bg-slate-950/95 backdrop-blur-2xl border-slate-800 text-white"
              : "bg-white/95 backdrop-blur-2xl border-slate-200 text-slate-800"
          }`}
        >
          <Link href="/" onClick={() => setMobileMenuOpen(false)} className={getMobileLinkClass("home")}>
            Home
          </Link>
          <Link href="/blogs" onClick={() => setMobileMenuOpen(false)} className={getMobileLinkClass("blogs")}>
            Blogs
          </Link>
          <Link href="/portfolio" onClick={() => setMobileMenuOpen(false)} className={getMobileLinkClass("portfolio")}>
            Portfolio
          </Link>
          <Link href="/clients" onClick={() => setMobileMenuOpen(false)} className={getMobileLinkClass("clients")}>
            Clients
          </Link>
          <Link href="/services" onClick={() => setMobileMenuOpen(false)} className={getMobileLinkClass("services")}>
            Services
          </Link>
          <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className={getMobileLinkClass("contact")}>
            Contact
          </Link>
          <div className="pt-2">
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="interactive-btn w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-md active:scale-95"
            >
              <span>Project Consultation</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
