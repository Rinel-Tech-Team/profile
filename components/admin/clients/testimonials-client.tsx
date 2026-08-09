"use client";

import { useState, useTransition, useMemo } from "react";
import { Plus, Search, Edit2, Trash2, X, Star, MessageSquareQuote, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useClientsStore } from "@/stores/clients-store";
import type { ClientTestimonialWithRelations, ClientWithRelations } from "@/core/types/clients";
import { createClientTestimonial, updateClientTestimonial, deleteClientTestimonial } from "@/core/actions/clients";
import Swal from "sweetalert2";

type TestimonialsClientProps = {
  initialTestimonials: ClientTestimonialWithRelations[];
  clients: ClientWithRelations[];
};

export default function TestimonialsClient({ initialTestimonials, clients }: TestimonialsClientProps) {
  const { testimonialSearchTerm, setTestimonialSearchTerm } = useClientsStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<ClientTestimonialWithRelations | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredTestimonials = useMemo(() => {
    return initialTestimonials.filter((testimonial) =>
      testimonial.content.toLowerCase().includes(testimonialSearchTerm.toLowerCase()) ||
      testimonial.client?.company_name.toLowerCase().includes(testimonialSearchTerm.toLowerCase())
    );
  }, [initialTestimonials, testimonialSearchTerm]);

  const handleOpenModal = (testimonial?: ClientTestimonialWithRelations) => {
    setEditingTestimonial(testimonial || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setEditingTestimonial(null), 200);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (editingTestimonial) formData.append("id", editingTestimonial.id);

    startTransition(async () => {
      const action = editingTestimonial ? updateClientTestimonial : createClientTestimonial;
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
      title: "Hapus Testimoni?",
      text: `Anda yakin ingin menghapus testimoni dari "${name}"?`,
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
          const res = await deleteClientTestimonial(id);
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Client Testimonials</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola review dan testimoni dari klien Anda.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
        >
          <Plus size={16} />
          Tambah Testimoni
        </button>
      </div>

      <div className="card border border-gray-200 p-0 overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gray-50/50 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari testimoni atau nama klien..."
              value={testimonialSearchTerm}
              onChange={(e) => setTestimonialSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 outline-none transition-all focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-5 py-4 font-medium">Klien</th>
                <th className="px-5 py-4 font-medium">Rating</th>
                <th className="px-5 py-4 font-medium">Komentar</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTestimonials.map((testimonial) => (
                <tr key={testimonial.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-4 font-medium text-gray-900 whitespace-nowrap">
                    {testimonial.client?.company_name || <span className="text-red-500 italic">Klien Terhapus</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1 text-yellow-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={14} fill={i < testimonial.rating ? "currentColor" : "none"} className={i < testimonial.rating ? "" : "text-gray-300"} />
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="line-clamp-2 max-w-md text-gray-600 italic">"{testimonial.content}"</p>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {testimonial.is_public ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 border border-green-200">
                        <Eye size={12} /> Public
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 border border-gray-200">
                        <EyeOff size={12} /> Hidden
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(testimonial)}
                        className="rounded-lg p-2 text-brand-600 hover:bg-brand-50 transition-colors"
                        title="Edit Testimoni"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(testimonial.id, testimonial.client?.company_name || "Unknown")}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition-colors"
                        title="Hapus Testimoni"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTestimonials.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500">
                    Tidak ada testimoni yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={handleCloseModal}>
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">
                {editingTestimonial ? "Edit Testimoni" : "Tambah Testimoni"}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-900 transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Klien <span className="text-red-500">*</span></label>
                <select
                  name="client_id"
                  defaultValue={editingTestimonial?.client_id || ""}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                >
                  <option value="">-- Pilih Klien --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.company_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Rating <span className="text-red-500">*</span></label>
                <select
                  name="rating"
                  defaultValue={editingTestimonial?.rating || 5}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                >
                  <option value="5">5 Bintang (⭐⭐⭐⭐⭐)</option>
                  <option value="4">4 Bintang (⭐⭐⭐⭐)</option>
                  <option value="3">3 Bintang (⭐⭐⭐)</option>
                  <option value="2">2 Bintang (⭐⭐)</option>
                  <option value="1">1 Bintang (⭐)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">Nama Pemberi Testimoni</label>
                  <input
                    type="text"
                    name="author_name"
                    defaultValue={editingTestimonial?.author_name || ""}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    placeholder="Contoh: Budi Santoso"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">Jabatan / Posisi</label>
                  <input
                    type="text"
                    name="author_position"
                    defaultValue={editingTestimonial?.author_position || ""}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    placeholder="Contoh: CEO, Nusantara Jaya"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Avatar / Foto Profil (URL atau Upload)</label>
                <input type="hidden" name="existing_avatar" value={editingTestimonial?.avatar_url || ""} />
                <input
                  type="text"
                  name="avatar_url"
                  defaultValue={editingTestimonial?.avatar_url || ""}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 mb-2"
                  placeholder="https://images.unsplash.com/..."
                />
                <input
                  type="file"
                  name="avatar"
                  accept="image/*"
                  className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Komentar / Ulasan <span className="text-red-500">*</span></label>
                <textarea
                  name="content"
                  defaultValue={editingTestimonial?.content || ""}
                  required
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 resize-none"
                  placeholder="Klien sangat puas dengan layanan..."
                ></textarea>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="is_public"
                  name="is_public"
                  value="true"
                  defaultChecked={editingTestimonial ? editingTestimonial.is_public : true}
                  className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                />
                <label htmlFor="is_public" className="text-sm text-gray-900">Show Publicly (Tampilkan di website)</label>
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
                  {isPending ? "Menyimpan..." : "Simpan Testimoni"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
