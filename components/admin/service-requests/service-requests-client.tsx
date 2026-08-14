"use client";

import React, { useState, useTransition } from "react";
import type { ServiceRequestWithRelations } from "@/core/types/services";
import {
  updateServiceRequestStatus,
  deleteServiceRequestAction,
  processServiceRequestToCustomer,
} from "@/core/actions/services";
import { toast } from "sonner";
import Swal from "sweetalert2";
import {
  Inbox,
  Search,
  CheckCircle,
  XCircle,
  Trash2,
  ExternalLink,
  UserCheck,
  FileText,
  Clock,
  Building,
  PhoneCall,
  Mail,
  DollarSign,
  Eye,
  X,
  Sparkles,
} from "lucide-react";

interface ServiceRequestsClientProps {
  initialRequests: ServiceRequestWithRelations[];
}

export function ServiceRequestsClient({ initialRequests }: ServiceRequestsClientProps) {
  const [requests, setRequests] = useState<ServiceRequestWithRelations[]>(initialRequests);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequestWithRelations | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredRequests = requests.filter((req) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      req.customer_name.toLowerCase().includes(query) ||
      req.company_name?.toLowerCase().includes(query) ||
      req.project_title?.toLowerCase().includes(query) ||
      req.service_name?.toLowerCase().includes(query);

    const matchesStatus = selectedStatus === "all" || req.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (id: string, newStatus: "pending" | "approved" | "rejected") => {
    startTransition(async () => {
      const res = await updateServiceRequestStatus(id, newStatus);
      if (res.success) {
        toast.success(res.message);
        setRequests((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
        );
        if (selectedRequest?.id === id) {
          setSelectedRequest((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
      } else {
        toast.error(res.error || "Gagal memperbarui status.");
      }
    });
  };

  const handleProcessToCustomer = (req: ServiceRequestWithRelations) => {
    Swal.fire({
      title: "Proses Permintaan Layanan?",
      text: `Permintaan dari "${req.customer_name}" akan dikonversi menjadi Data Customer resmi.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Ya, Proses ke Customer",
      cancelButtonText: "Batal",
    }).then((result) => {
      if (result.isConfirmed) {
        startTransition(async () => {
          const res = await processServiceRequestToCustomer(req.id);
          if (res.success) {
            toast.success(res.message);
            setRequests((prev) =>
              prev.map((r) => (r.id === req.id ? { ...r, status: "processed" } : r))
            );
            if (selectedRequest?.id === req.id) {
              setSelectedRequest((prev) => (prev ? { ...prev, status: "processed" } : null));
            }
          } else {
            toast.error(res.error || "Gagal memproses ke customer.");
          }
        });
      }
    });
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: "Hapus Permintaan Layanan?",
      text: "Data permintaan yang dihapus tidak dapat dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    }).then((result) => {
      if (result.isConfirmed) {
        startTransition(async () => {
          const res = await deleteServiceRequestAction(id);
          if (res.success) {
            toast.success(res.message);
            setRequests((prev) => prev.filter((r) => r.id !== id));
            if (selectedRequest?.id === id) setSelectedRequest(null);
          } else {
            toast.error(res.error || "Gagal menghapus data.");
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
            <Inbox className="text-blue-600" size={24} />
            <span>Service Requests</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Kelola pengajuan layanan dan kebutuhan proyek yang dikirimkan oleh pengunjung situs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
            Total: {requests.length} Requests
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 space-y-4 shadow-xs">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, perusahaan, atau proyek..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-xs text-gray-900 placeholder-gray-400 outline-none focus:border-blue-500 focus:bg-white transition-all font-medium"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {["all", "pending", "approved", "processed", "rejected"].map((st) => (
              <button
                key={st}
                onClick={() => setSelectedStatus(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer border ${
                  selectedStatus === st
                    ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                    : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Requests Data Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
        {filteredRequests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                  <th className="py-3.5 px-5">Nama Klien / Perusahaan</th>
                  <th className="py-3.5 px-5">Layanan / Proyek</th>
                  <th className="py-3.5 px-5">Kontak WA</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Tanggal</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-extrabold text-gray-900">{req.customer_name}</div>
                      <div className="text-[11px] text-gray-500 font-medium">
                        {req.company_name || "Personal Client"}
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-gray-900 max-w-xs truncate">
                        {req.project_title || req.service_name || "Custom Project"}
                      </div>
                      <div className="text-[11px] text-blue-600 font-semibold">
                        {req.service_name}
                      </div>
                    </td>
                    <td className="py-4 px-5 font-mono text-gray-800">
                      {req.customer_whatsapp || req.customer_phone || req.customer_email}
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold capitalize ${
                          req.status === "pending"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : req.status === "approved"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : req.status === "processed"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-gray-500 font-medium">
                      {new Date(req.created_at).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-4 px-5 text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedRequest(req)}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                        title="Detail Permintaan"
                      >
                        <Eye size={16} />
                      </button>

                      {req.status !== "processed" && (
                        <button
                          onClick={() => handleProcessToCustomer(req)}
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                          title="Proses ke Customer"
                        >
                          <UserCheck size={16} />
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(req.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Hapus Permintaan"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-gray-500 space-y-2">
            <Inbox size={36} className="mx-auto text-gray-300" />
            <p className="font-bold text-sm text-gray-700">Belum ada Permintaan Layanan.</p>
          </div>
        )}
      </div>

      {/* Detail Request Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar border border-gray-200">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-extrabold uppercase tracking-wider">
                  Request Detail
                </span>
                <h3 className="text-lg font-extrabold text-gray-900 mt-1">
                  {selectedRequest.project_title || selectedRequest.service_name || "Detail Permintaan"}
                </h3>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 space-y-1">
                <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                  <Building size={12} /> Nama Klien / Perusahaan
                </span>
                <p className="font-extrabold text-gray-900">{selectedRequest.customer_name}</p>
                <p className="text-gray-500">{selectedRequest.company_name || "Perorangan"}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 space-y-1">
                <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                  <PhoneCall size={12} /> Kontak WhatsApp / Email
                </span>
                <p className="font-bold text-gray-900">{selectedRequest.customer_whatsapp || selectedRequest.customer_phone || "-"}</p>
                <p className="text-gray-500">{selectedRequest.customer_email}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 space-y-1">
                <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                  <DollarSign size={12} /> Estimasi Budget
                </span>
                <p className="font-bold text-gray-900">{selectedRequest.budget_range || "Belum ditentukan"}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 space-y-1">
                <span className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1">
                  <Clock size={12} /> Target Timeline
                </span>
                <p className="font-bold text-gray-900">{selectedRequest.timeline_preference || "Fleksibel"}</p>
              </div>
            </div>

            {/* Message Detail */}
            <div className="space-y-1.5 text-xs">
              <span className="font-bold text-gray-700">Detail / Scope Kebutuhan:</span>
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 leading-relaxed font-normal whitespace-pre-wrap">
                {selectedRequest.message || "Tidak ada rincian tambahan diserahkan."}
              </div>
            </div>

            {/* Uploaded Concept File */}
            {selectedRequest.concept_file_url && (
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-blue-900 font-bold">
                  <FileText size={18} className="text-blue-600" />
                  <span>Berkas Konsep / Wireframe Terlampir</span>
                </div>
                <a
                  href={selectedRequest.concept_file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[11px] transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <span>Buka / Unduh File</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            )}

            {/* Actions Bar */}
            <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-gray-500 font-bold">Ubah Status:</span>
                <button
                  onClick={() => handleStatusChange(selectedRequest.id, "approved")}
                  className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 font-bold cursor-pointer transition-colors"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleStatusChange(selectedRequest.id, "rejected")}
                  className="px-3 py-1.5 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200 font-bold cursor-pointer transition-colors"
                >
                  Reject
                </button>
              </div>

              {selectedRequest.status !== "processed" && (
                <button
                  onClick={() => handleProcessToCustomer(selectedRequest)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold cursor-pointer transition-all flex items-center gap-1.5 shadow-md"
                >
                  <UserCheck size={14} />
                  <span>Proses Jadi Customer</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
