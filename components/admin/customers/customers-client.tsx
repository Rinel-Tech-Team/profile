"use client";

import React, { useState, useTransition } from "react";
import type {
  CustomerWithRelations,
  ProjectRequirement,
  ProjectContract,
} from "@/core/types/services";
import {
  deleteCustomerAction,
  createProjectRequirementAction,
  updateProjectRequirementAction,
  deleteProjectRequirementAction,
  createProjectContractAction,
  updateProjectContractAction,
  deleteProjectContractAction,
} from "@/core/actions/services";
import { toast } from "sonner";
import Swal from "sweetalert2";
import {
  Handshake,
  Search,
  Plus,
  FileText,
  FileCheck,
  Printer,
  Trash2,
  Edit,
  X,
  Building,
  PhoneCall,
  Mail,
  DollarSign,
  Clock,
  Briefcase,
  ChevronRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

interface CustomersClientProps {
  initialCustomers: CustomerWithRelations[];
}

export function CustomersClient({ initialCustomers }: CustomersClientProps) {
  const [customers, setCustomers] = useState<CustomerWithRelations[]>(initialCustomers);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerWithRelations | null>(null);

  // Requirement Modal State
  const [isReqModalOpen, setIsReqModalOpen] = useState(false);
  const [editingReq, setEditingReq] = useState<ProjectRequirement | null>(null);
  const [milestonesList, setMilestonesList] = useState<string[]>([]);
  const [reqFormData, setReqFormData] = useState({
    title: "",
    objective_scope: "",
    functional_requirements: "",
    technical_stack: "",
    deliverables: "",
    timeline_milestones: "",
    estimated_cost: "",
    status: "draft",
  });

  // Contract Modal State
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<ProjectContract | null>(null);
  const [selectedReqForContract, setSelectedReqForContract] = useState<ProjectRequirement | null>(null);
  const [contractFormData, setContractFormData] = useState({
    project_title: "",
    contract_value: "",
    scope_of_work: "",
    payment_terms: "",
    timeline_deliverables: "",
    intellectual_property_clause: "",
    warranty_maintenance_clause: "",
    second_party_name: "",
    status: "draft",
  });

  const [isPending, startTransition] = useTransition();

  const filteredCustomers = customers.filter((c) => {
    const query = searchQuery.toLowerCase().trim();
    return (
      !query ||
      c.name.toLowerCase().includes(query) ||
      c.company_name?.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query)
    );
  });

  // Handle Requirement Submit (Create / Edit)
  const handleReqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !reqFormData.title.trim()) {
      toast.error("Judul requirement wajib diisi.");
      return;
    }

    const payload = new FormData();
    payload.append("customer_id", selectedCustomer.id);
    payload.append("title", reqFormData.title);
    payload.append("objective_scope", reqFormData.objective_scope);
    payload.append("functional_requirements", reqFormData.functional_requirements);
    payload.append("technical_stack", reqFormData.technical_stack);
    payload.append("deliverables", reqFormData.deliverables);
    payload.append("timeline_milestones", reqFormData.timeline_milestones);
    payload.append("estimated_cost", reqFormData.estimated_cost);
    payload.append("status", reqFormData.status);

    if (editingReq) {
      payload.append("id", editingReq.id);
    }

    startTransition(async () => {
      const res = editingReq
        ? await updateProjectRequirementAction({}, payload)
        : await createProjectRequirementAction({}, payload);

      if (res.success) {
        toast.success(res.message);
        setIsReqModalOpen(false);
        setEditingReq(null);
        window.location.reload();
      } else {
        toast.error(res.error || "Gagal menyimpan requirement.");
      }
    });
  };

  // Open Requirement Modal for New or Edit
  const openReqModal = (req?: ProjectRequirement) => {
    if (req) {
      setEditingReq(req);
      const initialMilestones = req.timeline_milestones
        ? req.timeline_milestones.split(/\r?\n/).filter((line) => line.trim().length > 0)
        : ["Phase 1: Analysis & Design (1 Minggu)", "Phase 2: Core Engineering (3 Minggu)", "Phase 3: UAT & Production Launch (1 Minggu)"];
      setMilestonesList(initialMilestones);
      setReqFormData({
        title: req.title || "",
        objective_scope: req.objective_scope || "",
        functional_requirements: req.functional_requirements || "",
        technical_stack: req.technical_stack || "",
        deliverables: req.deliverables || "",
        timeline_milestones: initialMilestones.join("\n"),
        estimated_cost: req.estimated_cost || "",
        status: req.status || "draft",
      });
    } else {
      setEditingReq(null);
      const defaultMilestones = [
        "Phase 1: Analysis & Design (1 Minggu)",
        "Phase 2: Core Engineering (3 Minggu)",
        "Phase 3: UAT & Production Launch (1 Minggu)",
      ];
      setMilestonesList(defaultMilestones);
      setReqFormData({
        title: `Requirement Specs - ${selectedCustomer?.company_name || selectedCustomer?.name}`,
        objective_scope: "Pengembangan sistem informasi terintegrasi untuk mendukung efisiensi operasional bisnis.",
        functional_requirements: "1. Modul Manajemen User & Autentikasi Security\n2. Dashboard Analytics & Real-time Reporting\n3. Modul Layanan Transaksi & Notifikasi Automatis",
        technical_stack: "Next.js App Router, TypeScript, Supabase PostgreSQL, Cloudinary Storage, Tailwind CSS",
        deliverables: "1. Source Code Repository Akses Penuh\n2. User Manual Guide & Dokumentasi API\n3. Deployment Server & Production Setup",
        timeline_milestones: defaultMilestones.join("\n"),
        estimated_cost: "Rp 15.000.000",
        status: "draft",
      });
    }
    setIsReqModalOpen(true);
  };

  const handleMilestoneChange = (index: number, value: string) => {
    const updated = [...milestonesList];
    updated[index] = value;
    setMilestonesList(updated);
    setReqFormData({ ...reqFormData, timeline_milestones: updated.join("\n") });
  };

  const handleAddMilestone = () => {
    const updated = [...milestonesList, `Phase ${milestonesList.length + 1}: Tahapan Pengembangan Baru`];
    setMilestonesList(updated);
    setReqFormData({ ...reqFormData, timeline_milestones: updated.join("\n") });
  };

  const handleRemoveMilestone = (index: number) => {
    const updated = milestonesList.filter((_, i) => i !== index);
    setMilestonesList(updated);
    setReqFormData({ ...reqFormData, timeline_milestones: updated.join("\n") });
  };

  // Handle Contract Submit (Create / Edit)
  const handleContractSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !contractFormData.project_title.trim()) {
      toast.error("Judul proyek kontrak wajib diisi.");
      return;
    }

    const payload = new FormData();
    payload.append("customer_id", selectedCustomer.id);
    if (selectedReqForContract) {
      payload.append("requirement_id", selectedReqForContract.id);
    } else if (editingContract) {
      payload.append("requirement_id", editingContract.requirement_id);
    }

    payload.append("project_title", contractFormData.project_title);
    payload.append("contract_value", contractFormData.contract_value);
    payload.append("scope_of_work", contractFormData.scope_of_work);
    payload.append("payment_terms", contractFormData.payment_terms);
    payload.append("timeline_deliverables", contractFormData.timeline_deliverables);
    payload.append("intellectual_property_clause", contractFormData.intellectual_property_clause);
    payload.append("warranty_maintenance_clause", contractFormData.warranty_maintenance_clause);
    payload.append("second_party_name", contractFormData.second_party_name);
    payload.append("status", contractFormData.status);

    if (editingContract) {
      payload.append("id", editingContract.id);
    }

    startTransition(async () => {
      const res = editingContract
        ? await updateProjectContractAction({}, payload)
        : await createProjectContractAction({}, payload);

      if (res.success) {
        toast.success(res.message);
        setIsContractModalOpen(false);
        setEditingContract(null);
        window.location.reload();
      } else {
        toast.error(res.error || "Gagal menyimpan kontrak.");
      }
    });
  };

  // Open Contract Modal from Requirement
  const openContractModalFromReq = (req: ProjectRequirement) => {
    setSelectedReqForContract(req);
    setEditingContract(null);
    setContractFormData({
      project_title: req.title,
      contract_value: req.estimated_cost || "Rp 15.000.000",
      scope_of_work: req.functional_requirements || req.objective_scope || "",
      payment_terms: "1. DP 50% saat penandatanganan kontrak kerja sama.\n2. Pelunasan 50% setelah UAT dan penyerahan sistem (Handover).",
      timeline_deliverables: req.timeline_milestones || req.deliverables || "",
      intellectual_property_clause: "Hak cipta dan seluruh kepemilikan source code diserahkan sepenuhnya kepada Pihak Kedua setelah pelunasan pembayaran.",
      warranty_maintenance_clause: "Garansi pemeliharaan sistem & pembenahan bug gratis selama 30 (tiga puluh) hari kalender sejak peluncuran sistem.",
      second_party_name: selectedCustomer?.company_name || selectedCustomer?.name || "",
      status: "draft",
    });
    setIsContractModalOpen(true);
  };

  // Open Contract Modal for Edit
  const openContractModalForEdit = (ctr: ProjectContract) => {
    setEditingContract(ctr);
    setSelectedReqForContract(null);
    setContractFormData({
      project_title: ctr.project_title,
      contract_value: ctr.contract_value || "",
      scope_of_work: ctr.scope_of_work || "",
      payment_terms: ctr.payment_terms || "",
      timeline_deliverables: ctr.timeline_deliverables || "",
      intellectual_property_clause: ctr.intellectual_property_clause || "",
      warranty_maintenance_clause: ctr.warranty_maintenance_clause || "",
      second_party_name: ctr.second_party_name || "",
      status: ctr.status || "draft",
    });
    setIsContractModalOpen(true);
  };

  const handleDeleteRequirement = (id: string) => {
    Swal.fire({
      title: "Hapus Requirement?",
      text: "Dokumen requirement ini akan dihapus permanen.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    }).then((res) => {
      if (res.isConfirmed) {
        startTransition(async () => {
          const result = await deleteProjectRequirementAction(id);
          if (result.success) {
            toast.success(result.message);
            window.location.reload();
          } else {
            toast.error(result.error);
          }
        });
      }
    });
  };

  const handleDeleteContract = (id: string) => {
    Swal.fire({
      title: "Hapus Kontrak Kerja Sama?",
      text: "Dokumen kontrak kerja sama ini akan dihapus.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    }).then((res) => {
      if (res.isConfirmed) {
        startTransition(async () => {
          const result = await deleteProjectContractAction(id);
          if (result.success) {
            toast.success(result.message);
            window.location.reload();
          } else {
            toast.error(result.error);
          }
        });
      }
    });
  };

  const handleDeleteCustomer = (id: string) => {
    Swal.fire({
      title: "Hapus Customer?",
      text: "Data customer beserta requirement dan kontrak akan dihapus.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    }).then((res) => {
      if (res.isConfirmed) {
        startTransition(async () => {
          const result = await deleteCustomerAction(id);
          if (result.success) {
            toast.success(result.message);
            setCustomers((prev) => prev.filter((c) => c.id !== id));
            if (selectedCustomer?.id === id) setSelectedCustomer(null);
          } else {
            toast.error(result.error);
          }
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <Handshake className="text-blue-600" size={24} />
            <span>Customers & Business Requirements</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Kelola data customer, dokumen requirement gathering (PRD), dan kontrak kerja sama terstruktur.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
            {customers.length} Active Customers
          </span>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Customer List */}
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama customer / perusahaan..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-xs text-gray-900 placeholder-gray-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs divide-y divide-gray-100">
            {filteredCustomers.length > 0 ? (
              filteredCustomers.map((cust) => {
                const isSelected = selectedCustomer?.id === cust.id;
                return (
                  <div
                    key={cust.id}
                    onClick={() => setSelectedCustomer(cust)}
                    className={`p-4 cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? "bg-blue-50/80 border-l-4 border-l-blue-600"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <h4 className="font-extrabold text-xs text-gray-900 truncate">{cust.name}</h4>
                      <p className="text-[11px] text-gray-500 font-medium truncate">
                        {cust.company_name || "Perorangan"}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-gray-400">
                        <span>{cust.whatsapp || cust.email}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-[10px] font-extrabold">
                        {cust.requirements?.length || 0} PRD
                      </span>
                      <ChevronRight size={16} className={`text-gray-400 ${isSelected ? "text-blue-600" : ""}`} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-gray-400 text-xs font-bold">
                Belum ada Data Customer.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Customer Details, Requirements & Contracts */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCustomer ? (
            <div className="space-y-6">
              
              {/* Customer Header Info */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-extrabold uppercase">
                      Verified Customer
                    </span>
                    <h2 className="text-lg font-extrabold text-gray-900 mt-1">{selectedCustomer.name}</h2>
                    <p className="text-xs text-gray-500">{selectedCustomer.company_name || "Personal Client"}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openReqModal()}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Buat Project Requirement</span>
                    </button>

                    <button
                      onClick={() => handleDeleteCustomer(selectedCustomer.id)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Hapus Customer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <PhoneCall size={14} className="text-gray-400" />
                    <span>WhatsApp: <strong className="text-gray-900">{selectedCustomer.whatsapp || "-"}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail size={14} className="text-gray-400" />
                    <span>Email: <strong className="text-gray-900">{selectedCustomer.email}</strong></span>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: PROJECT REQUIREMENTS (PRD) ─── */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
                    <FileText className="text-blue-600" size={18} />
                    <span>Project Requirements (PRD)</span>
                    <span className="text-xs font-normal text-gray-400">
                      ({selectedCustomer.requirements?.length || 0})
                    </span>
                  </h3>
                </div>

                {selectedCustomer.requirements && selectedCustomer.requirements.length > 0 ? (
                  <div className="space-y-4">
                    {selectedCustomer.requirements.map((req) => (
                      <div
                        key={req.id}
                        className="bg-gray-50/80 border border-gray-200 rounded-xl p-5 space-y-3 hover:border-blue-300 transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200/60 pb-3">
                          <div>
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                req.status === "completed"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {req.status}
                            </span>
                            <h4 className="font-extrabold text-sm text-gray-900 mt-1">{req.title}</h4>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {/* PDF Button */}
                            <a
                              href={`/admin/customers/print-requirement/${req.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white font-extrabold text-[11px] transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                            >
                              <Printer size={13} />
                              <span>PDF Document</span>
                            </a>

                            <button
                              onClick={() => openReqModal(req)}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer"
                              title="Edit Requirement"
                            >
                              <Edit size={15} />
                            </button>

                            <button
                              onClick={() => handleDeleteRequirement(req.id)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                              title="Hapus Requirement"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>

                        {/* Summary Content */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-gray-400 font-bold text-[10px] uppercase">Lingkup & Ruang Pekerjaan</span>
                            <p className="text-gray-800 line-clamp-2 mt-0.5">{req.objective_scope || "-"}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 font-bold text-[10px] uppercase">Estimasi Cost & Deliverables</span>
                            <p className="text-blue-600 font-bold mt-0.5">{req.estimated_cost || "Custom"}</p>
                          </div>
                        </div>

                        {/* Action to create Contract */}
                        <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between">
                          <span className="text-[11px] text-gray-500 font-medium">
                            Status: {req.status === "completed" ? "Final / Locked" : "Draft (Bisa di-edit)"}
                          </span>

                          <button
                            onClick={() => openContractModalFromReq(req)}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                          >
                            <FileCheck size={13} />
                            <span>Buat Kontrak Kerja Sama</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-gray-400 text-xs border border-dashed border-gray-200 rounded-xl">
                    Belum ada Project Requirement untuk customer ini.
                  </div>
                )}
              </div>

              {/* ─── SECTION: PROJECT CONTRACTS (KONTRAK KERJA SAMA) ─── */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
                    <FileCheck className="text-emerald-600" size={18} />
                    <span>Kontrak Kerja Sama (Work Contracts)</span>
                    <span className="text-xs font-normal text-gray-400">
                      ({selectedCustomer.contracts?.length || 0})
                    </span>
                  </h3>
                </div>

                {selectedCustomer.contracts && selectedCustomer.contracts.length > 0 ? (
                  <div className="space-y-4">
                    {selectedCustomer.contracts.map((ctr) => (
                      <div
                        key={ctr.id}
                        className="bg-emerald-50/40 border border-emerald-200/80 rounded-xl p-5 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-200/60 pb-3">
                          <div>
                            <span className="font-mono text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                              {ctr.contract_number}
                            </span>
                            <h4 className="font-extrabold text-sm text-gray-900 mt-1">{ctr.project_title}</h4>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {/* PDF Button */}
                            <a
                              href={`/admin/customers/print-contract/${ctr.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-[11px] transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                            >
                              <Printer size={13} />
                              <span>Cetak PDF Kontrak</span>
                            </a>

                            <button
                              onClick={() => openContractModalForEdit(ctr)}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer"
                              title="Edit Kontrak"
                            >
                              <Edit size={15} />
                            </button>

                            <button
                              onClick={() => handleDeleteContract(ctr.id)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                              title="Hapus Kontrak"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-gray-400 font-bold text-[10px] uppercase">Nilai Kontrak</span>
                            <p className="text-emerald-700 font-extrabold text-sm mt-0.5">{ctr.contract_value || "-"}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 font-bold text-[10px] uppercase">Pihak Kedua (Client)</span>
                            <p className="text-gray-900 font-bold mt-0.5">{ctr.second_party_name || selectedCustomer.company_name}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-gray-400 text-xs border border-dashed border-gray-200 rounded-xl">
                    Belum ada Kontrak Kerja Sama yang diterbitkan.
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400 space-y-3">
              <Handshake size={40} className="mx-auto text-gray-300" />
              <p className="font-bold text-sm text-gray-700">Pilih Customer di sebelah kiri untuk mengelola Requirement & Kontrak.</p>
            </div>
          )}
        </div>

      </div>

      {/* ─── REQUIREMENT MODAL ─── */}
      {isReqModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar border border-gray-200">
            
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-extrabold uppercase">
                  Project Requirement Specs
                </span>
                <h3 className="text-lg font-extrabold text-gray-900 mt-1">
                  {editingReq ? "Edit Requirement" : "Buat Requirement Baru"}
                </h3>
              </div>
              <button
                onClick={() => setIsReqModalOpen(false)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleReqSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">Judul Requirement *</label>
                <input
                  type="text"
                  required
                  value={reqFormData.title}
                  onChange={(e) => setReqFormData({ ...reqFormData, title: e.target.value })}
                  placeholder="Judul Proyek / PRD Document"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">Tujuan & Lingkup Pekerjaan (Objective & Scope)</label>
                <textarea
                  rows={3}
                  value={reqFormData.objective_scope}
                  onChange={(e) => setReqFormData({ ...reqFormData, objective_scope: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">Rincian Fitur Fungsional (Functional Requirements)</label>
                <textarea
                  rows={4}
                  value={reqFormData.functional_requirements}
                  onChange={(e) => setReqFormData({ ...reqFormData, functional_requirements: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700">Teknologi Stack (Technical Architecture)</label>
                  <textarea
                    rows={3}
                    value={reqFormData.technical_stack}
                    onChange={(e) => setReqFormData({ ...reqFormData, technical_stack: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700">Hasil Serah Terima (Deliverables)</label>
                  <textarea
                    rows={3}
                    value={reqFormData.deliverables}
                    onChange={(e) => setReqFormData({ ...reqFormData, deliverables: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Timeline & Milestones Dynamic List Input */}
              <div className="space-y-2 border border-gray-200 rounded-2xl p-4 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="font-bold text-gray-800 text-xs">Timeline & Tahapan Milestones (Daftar Angka)</label>
                    <p className="text-[10px] text-gray-400">Tambahkan atau hapus tahapan pengerjaan proyek sesuai kesepakatan.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddMilestone}
                    className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-extrabold text-[11px] transition-colors flex items-center gap-1 cursor-pointer border border-blue-200"
                  >
                    <Plus size={13} />
                    <span>Tambah Milestone</span>
                  </button>
                </div>

                <div className="space-y-2 pt-1">
                  {milestonesList.map((milestone, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={milestone}
                        onChange={(e) => handleMilestoneChange(idx, e.target.value)}
                        placeholder={`Tahapan ${idx + 1} (contoh: Phase 1: Planning & UI Design - 1 Minggu)`}
                        className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-500 font-medium"
                      />
                      {milestonesList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMilestone(idx)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Hapus Tahapan Ini"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">Estimasi Total Biaya</label>
                <input
                  type="text"
                  value={reqFormData.estimated_cost}
                  onChange={(e) => setReqFormData({ ...reqFormData, estimated_cost: e.target.value })}
                  placeholder="Rp 15.000.000"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 outline-none focus:border-blue-500 font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">Status Requirement</label>
                <select
                  value={reqFormData.status}
                  onChange={(e) => setReqFormData({ ...reqFormData, status: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 outline-none focus:border-blue-500 font-bold"
                >
                  <option value="draft">Draft (Dapat diubah)</option>
                  <option value="completed">Completed (Final / Siap Kontrak)</option>
                </select>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsReqModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 font-bold cursor-pointer hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isPending ? "Simpan..." : "Simpan Requirement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── CONTRACT MODAL ─── */}
      {isContractModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar border border-gray-200">
            
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold uppercase">
                  Kontrak Kerja Sama Freelance/Agency
                </span>
                <h3 className="text-lg font-extrabold text-gray-900 mt-1">
                  {editingContract ? "Edit Kontrak Kerja Sama" : "Terbitkan Kontrak Kerja Sama"}
                </h3>
              </div>
              <button
                onClick={() => setIsContractModalOpen(false)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleContractSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700">Judul Proyek Kontrak *</label>
                  <input
                    type="text"
                    required
                    value={contractFormData.project_title}
                    onChange={(e) => setContractFormData({ ...contractFormData, project_title: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 outline-none focus:border-blue-500 font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700">Nama Pihak Kedua (Klien) *</label>
                  <input
                    type="text"
                    required
                    value={contractFormData.second_party_name}
                    onChange={(e) => setContractFormData({ ...contractFormData, second_party_name: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 outline-none focus:border-blue-500 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">Nilai Kontrak (Contract Value)</label>
                <input
                  type="text"
                  value={contractFormData.contract_value}
                  onChange={(e) => setContractFormData({ ...contractFormData, contract_value: e.target.value })}
                  placeholder="Rp 15.000.000"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 outline-none focus:border-blue-500 font-extrabold text-emerald-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">Ruang Lingkup Pekerjaan (Scope of Work)</label>
                <textarea
                  rows={3}
                  value={contractFormData.scope_of_work}
                  onChange={(e) => setContractFormData({ ...contractFormData, scope_of_work: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">Skema & Syarat Pembayaran (Payment Terms)</label>
                <textarea
                  rows={3}
                  value={contractFormData.payment_terms}
                  onChange={(e) => setContractFormData({ ...contractFormData, payment_terms: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700">Klausul Hak Kekayaan Intelektual (IP)</label>
                  <textarea
                    rows={3}
                    value={contractFormData.intellectual_property_clause}
                    onChange={(e) => setContractFormData({ ...contractFormData, intellectual_property_clause: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700">Klausul Garansi & Pemeliharaan</label>
                  <textarea
                    rows={3}
                    value={contractFormData.warranty_maintenance_clause}
                    onChange={(e) => setContractFormData({ ...contractFormData, warranty_maintenance_clause: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsContractModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 font-bold cursor-pointer hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isPending ? "Simpan..." : "Terbitkan Kontrak Kerja Sama"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
