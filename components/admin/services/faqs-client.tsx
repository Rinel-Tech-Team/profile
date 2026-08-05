"use client";

import { useState, useTransition, useMemo } from "react";
import { Plus, Search, Edit2, Trash2, X, MessageSquare, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useServicesStore } from "@/stores/services-store";
import type { ServiceFAQWithRelations, Service } from "@/core/types/services";
import { createServiceFaqAction, updateServiceFaqAction, deleteServiceFaqAction } from "@/core/actions/services";
import Swal from "sweetalert2";

type Props = {
  initialFaqs: ServiceFAQWithRelations[];
  services: Service[];
};

export default function ServiceFaqsClient({ initialFaqs, services }: Props) {
  const { searchTerm, setSearchTerm, isModalOpen, setIsModalOpen } = useServicesStore();
  const [editingFaq, setEditingFaq] = useState<ServiceFAQWithRelations | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredFaqs = useMemo(() => {
    return initialFaqs.filter((faq) =>
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (faq.service?.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [initialFaqs, searchTerm]);

  const handleOpenModal = (faq?: ServiceFAQWithRelations) => {
    setEditingFaq(faq || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setEditingFaq(null);
    }, 200);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (editingFaq) formData.append("id", editingFaq.id);

    startTransition(async () => {
      const action = editingFaq ? updateServiceFaqAction : createServiceFaqAction;
      const result = await action({}, formData);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message);
        handleCloseModal();
      }
    });
  };

  const handleDelete = (id: string, question: string) => {
    Swal.fire({
      title: "Hapus FAQ?",
      text: `Anda yakin ingin menghapus FAQ "${question}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        startTransition(async () => {
          const res = await deleteServiceFaqAction(id);
          if (res.error) toast.error(res.error);
          else toast.success(res.message);
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Service FAQs</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola pertanyaan yang sering diajukan untuk setiap layanan.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-600"
        >
          <Plus size={16} />
          Tambah FAQ
        </button>
      </div>

      <div className="card border border-gray-200 p-0 overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gray-50/50 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari pertanyaan atau layanan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-5 py-4 font-medium">Pertanyaan</th>
                <th className="px-5 py-4 font-medium">Layanan</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredFaqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-gray-900 flex items-start gap-2">
                      <MessageSquare size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        {faq.question}
                        <p className="text-xs text-gray-500 max-w-sm truncate mt-0.5 font-normal">{faq.answer}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {faq.service?.name || <span className="text-gray-400 italic">Unknown</span>}
                  </td>
                  <td className="px-5 py-4">
                    {faq.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 border border-green-200">
                        <Eye size={12} /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 border border-gray-200">
                        <EyeOff size={12} /> Hidden
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(faq)}
                        className="rounded-lg p-2 text-brand-600 hover:bg-brand-50 transition-colors"
                        title="Edit FAQ"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(faq.id, faq.question)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition-colors"
                        title="Hapus FAQ"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredFaqs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-gray-500">
                    Tidak ada FAQ yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={handleCloseModal}>
          <div className="w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                {editingFaq ? "Edit FAQ" : "Tambah FAQ Baru"}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-900 transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Layanan <span className="text-red-500">*</span></label>
                <select
                  name="service_id"
                  defaultValue={editingFaq?.service_id || ""}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                >
                  <option value="">-- Pilih Layanan --</option>
                  {services.map(srv => (
                    <option key={srv.id} value={srv.id}>{srv.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Pertanyaan (Question) <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="question"
                  defaultValue={editingFaq?.question || ""}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Contoh: Berapa lama waktu pengerjaan?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Jawaban (Answer) <span className="text-red-500">*</span></label>
                <textarea
                  name="answer"
                  defaultValue={editingFaq?.answer || ""}
                  required
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Jawaban untuk pertanyaan di atas..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    name="is_active"
                    value="true"
                    defaultChecked={editingFaq ? editingFaq.is_active : true}
                    className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                  />
                  <label htmlFor="is_active" className="text-sm font-medium text-gray-900">Aktif (Tampilkan)</label>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">Urutan (Sort Order)</label>
                  <input
                    type="number"
                    name="sort_order"
                    defaultValue={editingFaq?.sort_order || "0"}
                    className="w-full rounded border border-gray-300 px-2 py-1 text-xs outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-gray-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-colors disabled:opacity-50"
                >
                  {isPending ? "Menyimpan..." : "Simpan FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
