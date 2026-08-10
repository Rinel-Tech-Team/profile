import { getHomeSettings } from "@/core/actions/home";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Services | Rinel Tech Nusantara",
  description: "Layanan teknologi, paket perancangan perangkat lunak, dan infrastruktur cloud.",
};

export default async function ServicesPublicPage() {
  const settings = await getHomeSettings("published");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-x-hidden flex flex-col justify-between">
      {/* Background Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-600/15 blur-[130px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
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
            <Link href="/services" className="text-blue-400 font-bold border-b-2 border-blue-500 py-1">
              Services
            </Link>
            <Link href="/contact" className="hover:text-blue-400 transition-colors py-1">
              Contact
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-24 text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
          Layanan & Paket Solusi TI
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-base">
          Temukan berbagai paket layanan dan solusi teknologi terintegrasi yang dirancang untuk kebutuhan bisnis Anda.
        </p>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-slate-950 border-t border-slate-800/80 py-8 px-6 lg:px-12 text-slate-400 text-xs text-center">
        <p>&copy; {new Date().getFullYear()} Rinel Tech Nusantara. All rights reserved.</p>
      </footer>
    </div>
  );
}
