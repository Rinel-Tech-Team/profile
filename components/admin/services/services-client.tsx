"use client";

import { useState, useTransition, useMemo, useEffect } from "react";
import { Plus, Search, Edit2, Trash2, X, Wrench, Eye, EyeOff, FolderKanban, ZoomIn, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useServicesStore } from "@/stores/services-store";
import type { ServiceWithRelations, ServiceCategory } from "@/core/types/services";
import { createServiceAction, updateServiceAction, deleteServiceAction } from "@/core/actions/services";
import Swal from "sweetalert2";

type Props = {
  initialServices: ServiceWithRelations[];
  categories: ServiceCategory[];
};

export default function ServicesClient({ initialServices, categories }: Props) {
  const { searchTerm, setSearchTerm, isModalOpen, setIsModalOpen } = useServicesStore();
  const [editingService, setEditingService] = useState<ServiceWithRelations | null>(null);
  const [isPending, startTransition] = useTransition();
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [featuresList, setFeaturesList] = useState<string[]>([""]);
  const [priceStr, setPriceStr] = useState<string>("");
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string; subtitle?: string } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewImage(null);
      }
    };
    if (previewImage) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewImage]);

  const filteredServices = useMemo(() => {
    return initialServices.filter((srv) =>
      srv.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [initialServices, searchTerm]);

  const handleOpenModal = (srv?: ServiceWithRelations) => {
    if (srv) {
      setEditingService(srv);
      setIconPreview(srv.icon_url);
      setFeaturesList(srv.features?.length ? srv.features : [""]);
      setPriceStr(srv.starting_price?.toString() || "");
    } else {
      setEditingService(null);
      setIconPreview(null);
      setFeaturesList([""]);
      setPriceStr("");
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setEditingService(null);
      setIconPreview(null);
      setFeaturesList([""]);
      setPriceStr("");
    }, 200);
  };

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setIconPreview(url);
    }
  };

  const addFeature = () => setFeaturesList([...featuresList, ""]);
  const removeFeature = (index: number) => {
    const newF = [...featuresList];
    newF.splice(index, 1);
    setFeaturesList(newF.length ? newF : [""]);
  };
  const updateFeature = (index: number, val: string) => {
    const newF = [...featuresList];
    newF[index] = val;
    setFeaturesList(newF);
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "");
    setPriceStr(val);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (editingService) formData.append("id", editingService.id);
    if (editingService?.icon_url) formData.append("existing_icon", editingService.icon_url);

    // Filter features
    const validFeatures = featuresList.filter(f => f.trim() !== "");
    formData.delete("features"); // clear default array
    validFeatures.forEach(f => formData.append("features", f));

    startTransition(async () => {
      const action = editingService ? updateServiceAction : createServiceAction;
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
      title: "Hapus Layanan?",
      text: `Anda yakin ingin menghapus layanan "${name}"?`,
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
          const res = await deleteServiceAction(id);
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Services</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola daftar layanan utama Anda.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-600"
        >
          <Plus size={16} />
          Tambah Layanan
        </button>
      </div>

      <div className="card border border-gray-200 p-0 overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gray-50/50 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari layanan..."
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
                <th className="px-5 py-4 font-medium">Info Layanan</th>
                <th className="px-5 py-4 font-medium">Kategori</th>
                <th className="px-5 py-4 font-medium">Starting Price</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredServices.map((srv) => (
                <tr key={srv.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-4">
                      <div
                        onClick={() => {
                          if (srv.icon_url) {
                            setPreviewImage({
                              url: srv.icon_url,
                              title: srv.name,
                              subtitle: srv.category?.name,
                            });
                          }
                        }}
                        className={`relative group flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 overflow-hidden p-1 transition-all duration-200 ${
                          srv.icon_url ? "cursor-pointer hover:border-brand-500 hover:shadow-md hover:ring-2 hover:ring-brand-500/20" : ""
                        }`}
                        title={srv.icon_url ? "Klik untuk melihat preview gambar" : undefined}
                      >
                        {srv.icon_url ? (
                          <>
                            <img src={srv.icon_url} alt={srv.name} className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center rounded-lg">
                              <ZoomIn size={16} className="text-white drop-shadow-md" />
                            </div>
                          </>
                        ) : (
                          <Wrench size={20} className="text-gray-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{srv.name}</p>
                        <p className="text-xs text-gray-500 max-w-[200px] truncate mt-0.5">{srv.short_description || "Tidak ada deskripsi"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {srv.category ? (
                      <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 border border-blue-100">
                        {srv.category.name}
                      </span>
                    ) : (
                      <span className="text-gray-400 italic">None</span>
                    )}
                  </td>
                  <td className="px-5 py-4 font-medium text-gray-900">
                    {srv.starting_price ? `Rp ${srv.starting_price.toLocaleString('id-ID')}` : "Custom"}
                  </td>
                  <td className="px-5 py-4">
                    {srv.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 border border-green-200">
                        <Eye size={12} /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 border border-gray-200">
                        <EyeOff size={12} /> Draft
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(srv)}
                        className="rounded-lg p-2 text-brand-600 hover:bg-brand-50 transition-colors"
                        title="Edit Layanan"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(srv.id, srv.name)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition-colors"
                        title="Hapus Layanan"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredServices.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500">
                    Tidak ada layanan yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={handleCloseModal}>
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                {editingService ? "Edit Layanan" : "Tambah Layanan Baru"}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-900 transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">Nama Layanan <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="name"
                    defaultValue={editingService?.name || ""}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    placeholder="Contoh: Web Development"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">Kategori</label>
                  <select
                    name="category_id"
                    defaultValue={editingService?.category_id || ""}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  >
                    <option value="">-- Pilih Kategori --</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Deskripsi Singkat</label>
                <textarea
                  name="short_description"
                  defaultValue={editingService?.short_description || ""}
                  rows={2}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Ringkasan tentang layanan ini..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Deskripsi Lengkap (Detailed)</label>
                <textarea
                  name="detailed_description"
                  defaultValue={editingService?.detailed_description || ""}
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Penjelasan mendetail mengenai layanan ini..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Harga Mulai (Opsional)</label>
                <input type="hidden" name="starting_price" value={priceStr} />
                <input
                  type="text"
                  value={priceStr ? Number(priceStr).toLocaleString('id-ID') : ""}
                  onChange={handlePriceChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Contoh: 1.500.000"
                />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">Estimasi Waktu Pengerjaan</label>
                  <input
                    type="text"
                    name="estimated_delivery_time"
                    defaultValue={editingService?.estimated_delivery_time || ""}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    placeholder="Contoh: 2-4 Minggu"
                  />
                </div>
              </div>

              {/* Fitur (Features Included) */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Fitur yang Didapat (Features Included)</label>
                <div className="space-y-2">
                  {featuresList.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={feature}
                        onChange={(e) => updateFeature(idx, e.target.value)}
                        placeholder="Contoh: Source code lengkap"
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeFeature(idx)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addFeature}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
                  >
                    <Plus size={16} /> Tambah Fitur
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Icon / Ilustrasi Layanan</label>
                <div className="flex items-center gap-4">
                  <div
                    onClick={() => {
                      if (iconPreview) {
                        setPreviewImage({
                          url: iconPreview,
                          title: editingService ? editingService.name : "Preview Icon Layanan",
                        });
                      }
                    }}
                    className={`relative group h-16 w-16 flex-shrink-0 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center p-2 overflow-hidden transition-all ${
                      iconPreview ? "cursor-pointer hover:border-brand-500 hover:shadow-md hover:ring-2 hover:ring-brand-500/20" : ""
                    }`}
                    title={iconPreview ? "Klik untuk melihat preview gambar" : undefined}
                  >
                    {iconPreview ? (
                      <>
                        <img src={iconPreview} alt="Icon preview" className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center rounded-lg">
                          <ZoomIn size={18} className="text-white drop-shadow-md" />
                        </div>
                      </>
                    ) : (
                      <Wrench size={24} className="text-gray-300" />
                    )}
                  </div>
                  <input
                    type="file"
                    name="icon"
                    accept="image/*"
                    onChange={handleIconChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                <input
                  type="checkbox"
                  id="is_active"
                  name="is_active"
                  value="true"
                  defaultChecked={editingService ? editingService.is_active : true}
                  className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                />
                <label htmlFor="is_active" className="text-sm font-medium text-gray-900">Aktif (Tampilkan di halaman publik)</label>
              </div>

              <div className="pt-4 flex justify-end gap-3">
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
                  {isPending ? "Menyimpan..." : "Simpan Layanan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Preview Gambar */}
      {previewImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-3xl w-full max-h-[90vh] bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-950/60">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-brand-500/20 text-brand-400">
                  <ZoomIn size={18} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white tracking-wide">{previewImage.title}</h4>
                  {previewImage.subtitle && (
                    <span className="text-xs text-brand-300 bg-brand-500/20 px-2.5 py-0.5 rounded-full mt-0.5 inline-block font-medium border border-brand-500/30">
                      {previewImage.subtitle}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setPreviewImage(null)}
                className="rounded-full p-2 text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                title="Tutup (Esc)"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body Modal (Gambar) */}
            <div className="relative flex-1 p-8 flex items-center justify-center bg-gray-950/80 overflow-hidden min-h-[250px] max-h-[65vh]">
              {/* Pattern latar belakang transparan */}
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

              <img
                src={previewImage.url}
                alt={previewImage.title}
                className="relative max-h-[60vh] max-w-full object-contain rounded-xl shadow-2xl transition-all duration-300 hover:scale-[1.02]"
              />
            </div>

            {/* Footer Modal */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-800 bg-gray-950/60">
              <span className="text-xs text-gray-400">
                Klik di luar atau tekan <kbd className="px-1.5 py-0.5 text-[10px] bg-gray-800 rounded border border-gray-700 text-gray-300">Esc</kbd> untuk menutup
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={previewImage.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium text-gray-200 bg-gray-800 hover:bg-gray-700 border border-gray-700 transition-colors"
                >
                  <ExternalLink size={14} /> Buka Tab Baru
                </a>
                <button
                  onClick={() => setPreviewImage(null)}
                  className="px-4 py-1.5 text-xs font-medium text-white bg-brand-500 hover:bg-brand-600 rounded-lg shadow-sm transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
