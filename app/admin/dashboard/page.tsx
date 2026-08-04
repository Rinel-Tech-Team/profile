// ─── Presentation Layer: Dashboard Page ───
// Halaman utama dashboard admin

import { getSession } from "@/infrastructure/session/session";
import { redirect } from "next/navigation";

export default async function AdminDashboardPage() {
  const session = await getSession();

  // Double check: jika tidak ada session, redirect ke login
  if (!session) {
    redirect("/login");
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome to Dashboard Admin
        </h1>
        <p className="mt-1.5 text-sm text-gray-500">
          Selamat datang kembali, <span className="font-medium text-gray-700">{session.username}</span>! Berikut ringkasan aktivitas terbaru Anda.
        </p>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card: Total Projects */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs transition-shadow hover:shadow-theme-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Projects</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-900">24</h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/></svg>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-success-50 px-2 py-0.5 text-xs font-medium text-success-600">
              +12%
            </span>
            <span className="text-xs text-gray-400">dari bulan lalu</span>
          </div>
        </div>

        {/* Card: Active Tasks */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs transition-shadow hover:shadow-theme-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Tasks</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-900">18</h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success-50 text-success-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-success-50 px-2 py-0.5 text-xs font-medium text-success-600">
              +5%
            </span>
            <span className="text-xs text-gray-400">dari bulan lalu</span>
          </div>
        </div>

        {/* Card: Messages */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs transition-shadow hover:shadow-theme-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Messages</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-900">7</h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning-50 text-warning-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-600">
              3 baru
            </span>
            <span className="text-xs text-gray-400">belum dibaca</span>
          </div>
        </div>

        {/* Card: Service Requests */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs transition-shadow hover:shadow-theme-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Service Requests</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-900">5</h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-error-50 text-error-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-error-50 px-2 py-0.5 text-xs font-medium text-error-600">
              2 pending
            </span>
            <span className="text-xs text-gray-400">menunggu respon</span>
          </div>
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-r from-brand-600 via-brand-500 to-brand-700 p-8 text-white shadow-theme-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">
              👋 Halo, {session.username}!
            </h2>
            <p className="mt-2 max-w-lg text-sm text-white/80">
              Dashboard ini akan menjadi pusat kontrol untuk mengelola website, proyek, dan bisnis Anda. Konten detail akan segera ditambahkan.
            </p>
          </div>
          <div className="flex-shrink-0">
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-sm font-medium backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-green-400 shadow-sm shadow-green-400/50" />
              Sistem Aktif
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
