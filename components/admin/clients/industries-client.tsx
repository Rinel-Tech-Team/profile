"use client";

import { useState, useTransition, useMemo } from "react";
import { Plus, Search, Edit2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useClientsStore } from "@/stores/clients-store";
import type { ClientIndustry } from "@/core/types/clients";
import { createClientIndustry, updateClientIndustry, deleteClientIndustry } from "@/core/actions/clients";
import Swal from "sweetalert2";

type IndustriesClientProps = {
  initialIndustries: ClientIndustry[];
};

export default function IndustriesClient({ initialIndustries }: IndustriesClientProps) {
  const { industrySearchTerm, setIndustrySearchTerm } = useClientsStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndustry, setEditingIndustry] = useState<ClientIndustry | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredIndustries = useMemo(() => {
    return initialIndustries.filter((industry) =>
      industry.name.toLowerCase().includes(industrySearchTerm.toLowerCase())
    );
  }, [initialIndustries, industrySearchTerm]);

  const handleOpenModal = (industry?: ClientIndustry) => {
    setEditingIndustry(industry || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setEditingIndustry(null), 200);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (editingIndustry) formData.append("id", editingIndustry.id);

    startTransition(async () => {
      const action = editingIndustry ? updateClientIndustry : createClientIndustry;
      const result = await action({}, formData);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message);
        handleCloseModal();
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    Swal.fire({
      title: "Hapus Industri?",
      text: `Anda yakin ingin menghapus industri "${name}"?`,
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
          const res = await deleteClientIndustry(id);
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Industries</h1>
          <p className="text-sm text-gray-500 mt-1">Kategori industri dari klien Anda.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
        >
          <Plus size={16} />
          Tambah Industri
        </button>
      </div>

      <div className="card border border-gray-200 p-0 overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gray-50/50 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari industri..."
              value={industrySearchTerm}
              onChange={(e) => setIndustrySearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 outline-none transition-all focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-5 py-4 font-medium">Nama Industri</th>
                <th className="px-5 py-4 font-medium">Slug</th>
                <th className="px-5 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredIndustries.map((industry) => (
                <tr key={industry.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-4 font-medium text-gray-900">{industry.name}</td>
                  <td className="px-5 py-4 font-mono text-xs text-gray-500">{industry.slug}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(industry)}
                        className="rounded-lg p-2 text-brand-600 hover:bg-brand-50 transition-colors"
                        title="Edit Industri"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(industry.id, industry.name)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition-colors"
                        title="Hapus Industri"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredIndustries.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-gray-500">
                    Tidak ada industri yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={handleCloseModal}>
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">
                {editingIndustry ? "Edit Industri" : "Tambah Industri"}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-900 transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Nama Industri <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="name"
                  defaultValue={editingIndustry?.name || ""}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Contoh: Technology"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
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
                  {isPending ? "Menyimpan..." : "Simpan Industri"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
