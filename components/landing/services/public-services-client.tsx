"use client";

import React, { useState, useTransition } from "react";
import type {
  ServicePackageWithRelations,
  ServiceWithRelations,
  ServiceCategory,
  ServiceFAQWithRelations,
  Service,
} from "@/core/types/services";
import { createServiceRequestAction } from "@/core/actions/services";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { toast } from "sonner";
import {
  Wrench,
  CheckCircle2,
  Sparkles,
  Zap,
  ShieldCheck,
  Search,
  Upload,
  Send,
  X,
  FileText,
  HelpCircle,
  ChevronDown,
  PhoneCall,
  DollarSign,
  Clock,
  Building,
  User,
  Mail,
  ArrowRight,
  Star,
  Check,
  Layers,
  Box,
  Eye,
  Info,
  SlidersHorizontal,
} from "lucide-react";

interface PublicServicesClientProps {
  packages: ServicePackageWithRelations[];
  services: ServiceWithRelations[];
  categories: ServiceCategory[];
  faqs: ServiceFAQWithRelations[];
}

export function PublicServicesClient({
  packages,
  services,
  categories,
  faqs,
}: PublicServicesClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPackageFilter, setSelectedPackageFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Package Services Detail Modal State
  const [packageDetailModal, setPackageDetailModal] = useState<ServicePackageWithRelations | null>(null);

  // Request Form Modal State
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedRequestItem, setSelectedRequestItem] = useState<{
    id?: string;
    type: "package" | "service" | "custom";
    name: string;
    packageData?: ServicePackageWithRelations;
    serviceData?: ServiceWithRelations;
  } | null>(null);

  const [isPending, startTransition] = useTransition();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Form Fields State
  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_whatsapp: "",
    company_name: "",
    project_title: "",
    message: "",
    budget_range: "Rp 5.000.000 - Rp 15.000.000",
    timeline_preference: "1 - 2 Minggu",
  });
  const [conceptFile, setConceptFile] = useState<File | null>(null);

  // Open Request Modal
  const handleOpenRequestModal = (
    name: string,
    type: "package" | "service" | "custom",
    id?: string,
    pkgObj?: ServicePackageWithRelations,
    srvObj?: ServiceWithRelations
  ) => {
    setSelectedRequestItem({ name, type, id, packageData: pkgObj, serviceData: srvObj });
    setFormData((prev) => ({
      ...prev,
      project_title: `Request Solution: ${name}`,
    }));
    setIsRequestModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.customer_name.trim()) {
      toast.error("Silakan isi nama lengkap Anda.");
      return;
    }

    if (!formData.customer_whatsapp.trim() && !formData.customer_email.trim()) {
      toast.error("Silakan isi nomor WhatsApp atau Alamat Email untuk kontak.");
      return;
    }

    const payload = new FormData();
    payload.append("customer_name", formData.customer_name);
    payload.append("customer_email", formData.customer_email || `${formData.customer_whatsapp}@client.temp`);
    payload.append("customer_whatsapp", formData.customer_whatsapp);
    payload.append("company_name", formData.company_name);
    payload.append("project_title", formData.project_title);
    payload.append("message", formData.message);
    payload.append("budget_range", formData.budget_range);
    payload.append("timeline_preference", formData.timeline_preference);
    payload.append("service_name", selectedRequestItem?.name || "Custom Service Request");
    
    if (selectedRequestItem?.type === "service" && selectedRequestItem.id) {
      payload.append("service_id", selectedRequestItem.id);
    } else if (selectedRequestItem?.type === "package" && selectedRequestItem.id) {
      payload.append("package_id", selectedRequestItem.id);
    }

    if (conceptFile) {
      payload.append("concept_file", conceptFile);
    }

    startTransition(async () => {
      const res = await createServiceRequestAction({}, payload);
      if (res.success) {
        toast.success(res.message || "Permintaan layanan berhasil dikirim!");
        setIsRequestModalOpen(false);
        setFormData({
          customer_name: "",
          customer_email: "",
          customer_whatsapp: "",
          company_name: "",
          project_title: "",
          message: "",
          budget_range: "Rp 5.000.000 - Rp 15.000.000",
          timeline_preference: "1 - 2 Minggu",
        });
        setConceptFile(null);
      } else {
        toast.error(res.error || "Gagal mengirimkan pengajuan layanan.");
      }
    });
  };

  // Helper to check if a service belongs to a package
  const getServicesForPackage = (pkg: ServicePackageWithRelations): ServiceWithRelations[] => {
    if (pkg.services && pkg.services.length > 0) {
      const pkgServiceIds = new Set(pkg.services.map((s) => s.id));
      return services.filter((s) => pkgServiceIds.has(s.id));
    }
    if (pkg.service_ids && pkg.service_ids.length > 0) {
      const pkgServiceIds = new Set(pkg.service_ids);
      return services.filter((s) => pkgServiceIds.has(s.id));
    }
    if (pkg.service_id) {
      return services.filter((s) => s.id === pkg.service_id);
    }
    return [];
  };

  // Filtered Services List
  const filteredServices = services.filter((srv) => {
    const matchesSearch =
      !searchQuery ||
      srv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.short_description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" ||
      srv.category_id === selectedCategory ||
      srv.category?.slug === selectedCategory;

    let matchesPackage = true;
    if (selectedPackageFilter !== "all") {
      const targetPkg = packages.find((p) => p.id === selectedPackageFilter);
      if (targetPkg) {
        const pkgServices = getServicesForPackage(targetPkg);
        matchesPackage = pkgServices.some((s) => s.id === srv.id);
      }
    }

    return matchesSearch && matchesCategory && matchesPackage;
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-8 text-slate-900 bg-white font-sans selection:bg-blue-600 selection:text-white space-y-20">
      
      {/* ─── 1. HERO SECTION ─── */}
      <ScrollReveal variant="fade-down" delay={50} reAnimate={false}>
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-extrabold uppercase tracking-wider shadow-2xs">
            <Sparkles size={14} className="text-blue-600 animate-pulse" />
            <span>Digital Engineering & Package Solutions</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Tailored Services & Integrated <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600">Software Packages</span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
            Pilih paket pengadaan perangkat lunak siap pakai atau jelajahi modul service kustom yang dapat disesuaikan dengan kebutuhan bisnis Anda.
          </p>
        </div>
      </ScrollReveal>

      {/* ─── 2. PRICING & SERVICE PACKAGES SECTION ─── */}
      {packages.length > 0 && (
        <ScrollReveal variant="fade-up" delay={100} reAnimate={false}>
          <div className="space-y-8">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center justify-center gap-2">
                <Box className="text-blue-600" size={28} />
                <span>Paket Layanan Terintegrasi</span>
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm">
                Klik salah satu paket untuk melihat **seluruh daftar service** yang sudah termasuk di dalamnya.
              </p>
            </div>

            {/* Packages Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
              {packages.map((pkg) => {
                const pkgServices = getServicesForPackage(pkg);
                const isFilterActive = selectedPackageFilter === pkg.id;

                return (
                  <div
                    key={pkg.id}
                    className={`group relative bg-white border rounded-3xl p-8 flex flex-col justify-between space-y-6 transition-all duration-300 hover:-translate-y-2 ${
                      pkg.is_popular
                        ? "border-blue-500 shadow-xl ring-2 ring-blue-500/20"
                        : "border-slate-200 shadow-2xs hover:shadow-xl hover:border-blue-300"
                    } ${isFilterActive ? "ring-2 ring-blue-600 bg-blue-50/20" : ""}`}
                  >
                    {pkg.is_popular && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md flex items-center gap-1.5 animate-bounce-subtle">
                        <Zap size={12} className="fill-white" />
                        <span>Paling Populer</span>
                      </div>
                    )}

                    <div className="space-y-5">
                      <div className="space-y-2 border-b border-slate-100 pb-5">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                            {pkg.name}
                          </h3>
                          <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[10px] font-extrabold">
                            {pkgServices.length} Services
                          </span>
                        </div>

                        {pkg.description && (
                          <p className="text-slate-500 text-xs leading-relaxed">{pkg.description}</p>
                        )}

                        <div className="pt-2 flex items-baseline gap-1">
                          <span className="text-2xl sm:text-3xl font-black text-slate-900">
                            {pkg.price > 0
                              ? `Rp ${pkg.price.toLocaleString("id-ID")}`
                              : "Custom Budget"}
                          </span>
                          {pkg.price > 0 && (
                            <span className="text-slate-400 text-xs font-semibold">/ proyek</span>
                          )}
                        </div>
                      </div>

                      {/* Package Included Services List */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-1">
                            <Layers size={13} />
                            <span>Service Terkait Paket ({pkgServices.length}):</span>
                          </p>
                        </div>

                        {pkgServices.length > 0 ? (
                          <div className="space-y-2">
                            {pkgServices.slice(0, 4).map((s) => (
                              <div
                                key={s.id}
                                className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-800 font-bold group-hover:border-blue-200 group-hover:bg-blue-50/40 transition-all"
                              >
                                <CheckCircle2 size={15} className="text-blue-600 shrink-0" />
                                <span className="truncate">{s.name}</span>
                              </div>
                            ))}
                            {pkgServices.length > 4 && (
                              <p className="text-[11px] text-slate-400 font-bold italic pl-2">
                                +{pkgServices.length - 4} service lainnya...
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {pkg.features && pkg.features.map((feat, fIdx) => (
                              <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                                <CheckCircle2 size={15} className="text-blue-600 shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Package Card Buttons */}
                    <div className="space-y-2 pt-4 border-t border-slate-100">
                      {/* Button to view all services in modal */}
                      <button
                        onClick={() => setPackageDetailModal(pkg)}
                        className="w-full py-2.5 px-4 rounded-xl border border-blue-200 bg-blue-50/60 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Eye size={15} />
                        <span>Lihat Detail Services Sesuai Paket</span>
                      </button>

                      {/* Request package CTA */}
                      <button
                        onClick={() => handleOpenRequestModal(pkg.name, "package", pkg.id, pkg)}
                        className={`w-full py-3 px-4 rounded-2xl font-extrabold text-xs cursor-pointer transition-all flex items-center justify-center gap-2 shadow-sm ${
                          pkg.is_popular
                            ? "bg-blue-600 hover:bg-blue-700 text-white"
                            : "bg-slate-900 hover:bg-black text-white"
                        }`}
                      >
                        <span>Pilih & Request Paket {pkg.name}</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* ─── 3. SERVICES EXPLORER & PACKAGE FILTER ─── */}
      <ScrollReveal variant="fade-up" delay={150} reAnimate={false}>
        <div className="space-y-8 pt-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-6">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
                <Wrench className="text-blue-600" size={26} />
                <span>Modul Layanan Digital</span>
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm">
                Gunakan filter di bawah untuk melihat service berdasarkan paket atau kategori khusus.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama service..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          {/* Filter Bar: Packages & Categories */}
          <div className="space-y-4 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80">
            {/* Package Filter Pills */}
            {packages.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-slate-500 flex items-center gap-1 mr-2">
                  <Box size={14} className="text-blue-600" /> Filter Paket:
                </span>
                <button
                  onClick={() => setSelectedPackageFilter("all")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    selectedPackageFilter === "all"
                      ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Semua Paket
                </button>
                {packages.map((pkg) => (
                  <button
                    key={pkg.id}
                    onClick={() => setSelectedPackageFilter(pkg.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      selectedPackageFilter === pkg.id
                        ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    Paket {pkg.name}
                  </button>
                ))}
              </div>
            )}

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60">
              <span className="text-xs font-extrabold text-slate-500 flex items-center gap-1 mr-2">
                <SlidersHorizontal size={14} className="text-blue-600" /> Kategori:
              </span>
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  selectedCategory === "all"
                    ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                Semua Kategori
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    selectedCategory === cat.id
                      ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Services Grid */}
          {filteredServices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((srv) => {
                // Find packages that contain this service
                const parentPackages = packages.filter((pkg) => {
                  const pServices = getServicesForPackage(pkg);
                  return pServices.some((s) => s.id === srv.id);
                });

                return (
                  <div
                    key={srv.id}
                    className="group bg-white border border-slate-200/80 rounded-3xl p-6 flex flex-col justify-between space-y-5 shadow-2xs hover:shadow-2xl hover:border-blue-400 hover:-translate-y-1.5 transition-all duration-300"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                          {srv.icon_url ? (
                            <img src={srv.icon_url} alt={srv.name} className="w-7 h-7 object-contain" />
                          ) : (
                            <Wrench size={22} />
                          )}
                        </div>
                        {srv.category && (
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-extrabold">
                            {srv.category.name}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {srv.name}
                        </h3>
                        <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">
                          {srv.short_description || "High performance digital software engineering service."}
                        </p>
                      </div>

                      {/* Included in Packages Badge */}
                      {parentPackages.length > 0 && (
                        <div className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-1">
                          <span className="text-[10px] font-extrabold uppercase text-blue-700 flex items-center gap-1">
                            <Box size={12} /> Tersedia di Paket:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {parentPackages.map((p) => (
                              <span
                                key={p.id}
                                className="px-2 py-0.5 rounded bg-blue-600 text-white font-extrabold text-[10px]"
                              >
                                {p.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Features tags */}
                      {srv.features && srv.features.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {srv.features.slice(0, 3).map((f, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-semibold"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase">Mulai Dari</p>
                        <p className="text-sm font-extrabold text-slate-900">
                          {srv.starting_price
                            ? `Rp ${srv.starting_price.toLocaleString("id-ID")}`
                            : "Konsultasi Free"}
                        </p>
                      </div>

                      <button
                        onClick={() => handleOpenRequestModal(srv.name, "service", srv.id, undefined, srv)}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <span>Request Service</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-400 bg-slate-50 rounded-3xl border border-dashed border-slate-200 space-y-3">
              <Wrench size={36} className="mx-auto text-slate-300" />
              <p className="font-extrabold text-sm text-slate-700">Tidak ada service yang cocok dengan filter Anda.</p>
              <button
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedPackageFilter("all");
                  setSearchQuery("");
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs cursor-pointer"
              >
                Reset Semua Filter
              </button>
            </div>
          )}
        </div>
      </ScrollReveal>

      {/* ─── 4. FAQS ACCORDION SECTION ─── */}
      {faqs.length > 0 && (
        <ScrollReveal variant="fade-up" delay={200} reAnimate={false}>
          <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-8 sm:p-12 space-y-6 shadow-2xs">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                <HelpCircle size={14} />
                <span>Frequently Asked Questions</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Pertanyaan Yang Sering Diajukan
              </h2>
            </div>

            <div className="max-w-3xl mx-auto space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={faq.id}
                    className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs transition-all"
                  >
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full p-5 text-left font-extrabold text-sm text-slate-900 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/80 transition-colors"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={18}
                        className={`text-slate-400 transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-blue-600" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-slate-600 text-xs leading-relaxed border-t border-slate-100 animate-fade-in">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* ─── 5. PACKAGE SERVICES BREAKDOWN MODAL ─── */}
      {packageDetailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider border border-blue-200">
                  Detail Service Dalam Paket
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-2">
                  Paket {packageDetailModal.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Harga Paket: <strong className="text-slate-900">
                    {packageDetailModal.price > 0
                      ? `Rp ${packageDetailModal.price.toLocaleString("id-ID")}`
                      : "Custom Budget"}
                  </strong>
                </p>
              </div>
              <button
                onClick={() => setPackageDetailModal(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Package Services List */}
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers size={14} className="text-blue-600" />
                <span>Daftar Layanan Terintegrasi ({getServicesForPackage(packageDetailModal).length}):</span>
              </h4>

              {getServicesForPackage(packageDetailModal).length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {getServicesForPackage(packageDetailModal).map((srv) => (
                    <div
                      key={srv.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-blue-300 hover:bg-blue-50/30 transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                          {srv.icon_url ? (
                            <img src={srv.icon_url} alt={srv.name} className="w-5 h-5 object-contain" />
                          ) : (
                            <Wrench size={16} />
                          )}
                        </div>
                        <div>
                          <h5 className="font-extrabold text-xs text-slate-900">{srv.name}</h5>
                          {srv.category && (
                            <span className="text-[10px] text-slate-500 font-medium">{srv.category.name}</span>
                          )}
                        </div>
                      </div>

                      {srv.short_description && (
                        <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                          {srv.short_description}
                        </p>
                      )}

                      {srv.features && srv.features.length > 0 && (
                        <div className="pt-1 flex flex-wrap gap-1">
                          {srv.features.slice(0, 3).map((f, fIdx) => (
                            <span key={fIdx} className="px-2 py-0.5 rounded bg-white text-slate-700 text-[9px] font-bold border border-slate-200">
                              {f}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 text-slate-500 text-xs">
                  Semua fitur & modifikasi dikustomisasi penuh sesuai requirement Anda.
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setPackageDetailModal(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-all cursor-pointer"
              >
                Tutup
              </button>

              <button
                onClick={() => {
                  const pkg = packageDetailModal;
                  setPackageDetailModal(null);
                  handleOpenRequestModal(pkg.name, "package", pkg.id, pkg);
                }}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <span>Pilih & Request Paket Ini</span>
                <ArrowRight size={14} />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ─── 6. SERVICE REQUEST FORM MODAL ─── */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-[11px] font-extrabold uppercase tracking-wider">
                  Service Request Form
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                  {selectedRequestItem?.name || "Request Custom Solution"}
                </h3>
              </div>
              <button
                onClick={() => setIsRequestModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Display Package Included Services in Request Form */}
            {selectedRequestItem?.packageData && (
              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80 space-y-2">
                <span className="text-[11px] font-extrabold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers size={14} />
                  <span>Daftar Service Terintegrasi dalam Paket Ini:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {getServicesForPackage(selectedRequestItem.packageData).map((s) => (
                    <span
                      key={s.id}
                      className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-900 font-extrabold text-[11px] flex items-center gap-1 shadow-2xs"
                    >
                      <CheckCircle2 size={12} className="text-blue-600" />
                      <span>{s.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Customer Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <User size={14} className="text-slate-400" />
                    <span>Nama Lengkap *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
                  />
                </div>

                {/* WhatsApp Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <PhoneCall size={14} className="text-slate-400" />
                    <span>No. WhatsApp / Telp *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customer_whatsapp}
                    onChange={(e) => setFormData({ ...formData, customer_whatsapp: e.target.value })}
                    placeholder="Contoh: 081234567890"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Mail size={14} className="text-slate-400" />
                    <span>Alamat Email (Opsional)</span>
                  </label>
                  <input
                    type="email"
                    value={formData.customer_email}
                    onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                    placeholder="email@perusahaan.com (Opsional)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
                  />
                </div>

                {/* Company Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Building size={14} className="text-slate-400" />
                    <span>Nama Perusahaan / Perorangan (Opsional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    placeholder="PT. Inovasi Digital atau Perorangan (Opsional)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>

              {/* Project Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Judul Proyek / Solusi</label>
                <input
                  type="text"
                  value={formData.project_title}
                  onChange={(e) => setFormData({ ...formData, project_title: e.target.value })}
                  placeholder="Pengembangan Aplikasi E-Commerce Mobile"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Budget Range */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <DollarSign size={14} className="text-slate-400" />
                    <span>Perkiraan Anggaran</span>
                  </label>
                  <select
                    value={formData.budget_range}
                    onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 transition-all font-semibold"
                  >
                    <option value="< Rp 5.000.000">&lt; Rp 5.000.000</option>
                    <option value="Rp 5.000.000 - Rp 15.000.000">Rp 5.000.000 - Rp 15.000.000</option>
                    <option value="Rp 15.000.000 - Rp 35.000.000">Rp 15.000.000 - Rp 35.000.000</option>
                    <option value="> Rp 35.000.000">&gt; Rp 35.000.000 (Enterprise)</option>
                  </select>
                </div>

                {/* Timeline Preference */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Clock size={14} className="text-slate-400" />
                    <span>Target Waktu Pengerjaan</span>
                  </label>
                  <select
                    value={formData.timeline_preference}
                    onChange={(e) => setFormData({ ...formData, timeline_preference: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 transition-all font-semibold"
                  >
                    <option value="1 - 2 Minggu">1 - 2 Minggu (Fast Track)</option>
                    <option value="2 - 4 Minggu">2 - 4 Minggu</option>
                    <option value="1 - 3 Bulan">1 - 3 Bulan</option>
                    <option value="Fleksibel">Fleksibel / Sesuai Requirement</option>
                  </select>
                </div>
              </div>

              {/* Message / Scope Detail */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Deskripsi / Detail Kebutuhan Proyek</label>
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Jelaskan kebutuhan alur fitur, teknologi yang diinginkan, atau referensi sistem..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
                />
              </div>

              {/* Optional Concept File Upload */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Upload size={14} className="text-slate-400" />
                    <span>Upload Konsep Dokumen / Wireframe (Opsional)</span>
                  </span>
                  <span className="text-[10px] text-slate-400">PDF, DOCX, ZIP, Image (Max 10MB)</span>
                </label>
                
                <div className="relative border-2 border-dashed border-slate-200 rounded-2xl p-3.5 bg-slate-50 hover:bg-blue-50/50 hover:border-blue-300 transition-all text-center">
                  <input
                    type="file"
                    onChange={(e) => setConceptFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {conceptFile ? (
                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-blue-600">
                      <FileText size={16} />
                      <span>{conceptFile.name}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConceptFile(null);
                        }}
                        className="text-slate-400 hover:text-red-500 text-xs ml-2 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 flex items-center justify-center gap-2 font-medium">
                      <Upload size={16} className="text-slate-400" />
                      <span>Klik atau seret file konsep/brief Anda ke sini</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Send size={14} />
                  <span>{isPending ? "Mengirimkan..." : "Kirim Permintaan Layanan"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
