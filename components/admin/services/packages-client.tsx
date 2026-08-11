"use client";

import { useState, useTransition, useMemo } from "react";
import { Plus, Search, Edit2, Trash2, X, Tag, Check } from "lucide-react";
import { toast } from "sonner";
import { useServicesStore } from "@/stores/services-store";
import type { ServicePackageWithRelations, Service } from "@/core/types/services";
import { createServicePackageAction, updateServicePackageAction, deleteServicePackageAction } from "@/core/actions/services";
import Swal from "sweetalert2";

type Props = {
  initialPackages: ServicePackageWithRelations[];
  services: Service[];
};

export default function PackagesClient({ initialPackages, services }: Props) {
  const { searchTerm, setSearchTerm, isModalOpen, setIsModalOpen } = useServicesStore();
  const [editingPackage, setEditingPackage] = useState<ServicePackageWithRelations | null>(null);
  const [isPending, startTransition] = useTransition();
  const [featuresList, setFeaturesList] = useState<string[]>([""]);
  const [priceStr, setPriceStr] = useState<string>("");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);

  const filteredPackages = useMemo(() => {
    return initialPackages.filter((pkg) => {
      const search = searchTerm.toLowerCase();
      const nameMatch = pkg.name.toLowerCase().includes(search);
      const serviceMatch =
        pkg.services?.some((srv) => srv.name.toLowerCase().includes(search)) ||
        pkg.service?.name.toLowerCase().includes(search);
      return nameMatch || serviceMatch;
    });
  }, [initialPackages, searchTerm]);

  const handleOpenModal = (pkg?: ServicePackageWithRelations) => {
    if (pkg) {
      setEditingPackage(pkg);
      setFeaturesList(pkg.features?.length ? pkg.features : [""]);
      setPriceStr(pkg.price.toString());
      const initialIds = pkg.services?.length
        ? pkg.services.map((s) => s.id)
        : pkg.service_ids?.length
        ? pkg.service_ids
        : pkg.service_id
        ? [pkg.service_id]
        : [];
      setSelectedServiceIds(initialIds);
    } else {
      setEditingPackage(null);
      setFeaturesList([""]);
      setPriceStr("");
      setSelectedServiceIds([]);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setEditingPackage(null);
      setFeaturesList([""]);
      setPriceStr("");
      setSelectedServiceIds([]);
    }, 200);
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

    if (selectedServiceIds.length === 0) {
      toast.error("Pilih minimal satu layanan untuk paket ini.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    if (editingPackage) formData.append("id", editingPackage.id);

    // Append all selected service_ids
    formData.delete("service_ids");
    selectedServiceIds.forEach((id) => formData.append("service_ids", id));

    // Filter features
    const validFeatures = featuresList.filter((f) => f.trim() !== "");
    formData.delete("features");
    validFeatures.forEach((f) => formData.append("features", f));

    startTransition(async () => {
      const action = editingPackage ? updateServicePackageAction : createServicePackageAction;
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
      title: "Hapus Paket?",
      text: `Anda yakin ingin menghapus paket "${name}"?`,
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
          const res = await deleteServicePackageAction(id);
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Packages / Pricing</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola paket harga (Standard, Advanced, dll) yang mencakup satu atau beberapa layanan.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-600"
        >
          <Plus size={16} />
          Tambah Paket
        </button>
      </div>

      <div className="card border border-gray-200 p-0 overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gray-50/50 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari paket atau layanan..."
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
                <th className="px-5 py-4 font-medium">Nama Paket</th>
                <th className="px-5 py-4 font-medium">Layanan Terkait</th>
                <th className="px-5 py-4 font-medium">Harga</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPackages.map((pkg) => (
                <tr key={pkg.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-gray-900 flex items-center gap-2">
                      <Tag size={14} className="text-brand-500" />
                      {pkg.name}
                      {pkg.is_popular && (
                        <span className="inline-flex rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 uppercase">Popular</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5 max-w-xs">
                      {pkg.services && pkg.services.length > 0 ? (
                        pkg.services.map((srv) => (
                          <span
                            key={srv.id}
                            className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 border border-blue-100"
                          >
                            {srv.name}
                          </span>
                        ))
                      ) : pkg.service ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 border border-blue-100">
                          {pkg.service.name}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">Semua Layanan</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 font-medium text-gray-900">
                    Rp {pkg.price.toLocaleString('id-ID')}
                  </td>
                  <td className="px-5 py-4">
                    {pkg.is_public !== false ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 border border-green-200">
                        Public
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 border border-gray-200">
                        Draft/Hidden
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(pkg)}
                        className="rounded-lg p-2 text-brand-600 hover:bg-brand-50 transition-colors"
                        title="Edit Paket"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(pkg.id, pkg.name)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition-colors"
                        title="Hapus Paket"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPackages.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500">
                    Tidak ada paket yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={handleCloseModal}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                {editingPackage ? "Edit Paket" : "Tambah Paket Baru"}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-900 transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Nama Paket <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="name"
                  defaultValue={editingPackage?.name || ""}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Contoh: Standard Digital"
                />
              </div>

              {/* Multi-Select Layanan */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-gray-900">
                    Layanan Terkait <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs font-semibold text-brand-600 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
                    {selectedServiceIds.length} Layanan Dipilih
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-2.5">
                  Pilih satu atau beberapa layanan yang mencakup paket ini (Multi-Select).
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto p-3 border border-gray-200 rounded-xl bg-gray-50/50">
                  {services.map((srv) => {
                    const isSelected = selectedServiceIds.includes(srv.id);
                    return (
                      <label
                        key={srv.id}
                        className={`flex items-center gap-3 p-2.5 rounded-lg border transition-all cursor-pointer select-none ${
                          isSelected
                            ? "bg-brand-50/90 border-brand-500 text-brand-900 shadow-sm ring-1 ring-brand-500/30"
                            : "bg-white border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          value={srv.id}
                          checked={isSelected}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedServiceIds([...selectedServiceIds, srv.id]);
                            } else {
                              setSelectedServiceIds(selectedServiceIds.filter((id) => id !== srv.id));
                            }
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{srv.name}</p>
                        </div>
                        {isSelected && <Check size={14} className="text-brand-600 shrink-0" />}
                      </label>
                    );
                  })}
                  {services.length === 0 && (
                    <p className="text-xs text-gray-500 italic col-span-2 py-2 text-center">
                      Belum ada data layanan. Silakan tambah layanan di submenu "All Services" terlebih dahulu.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Harga (Rp) <span className="text-red-500">*</span></label>
                <input type="hidden" name="price" value={priceStr} />
                <input
                  type="text"
                  value={priceStr ? Number(priceStr).toLocaleString('id-ID') : ""}
                  onChange={handlePriceChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Contoh: 1.500.000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Deskripsi Singkat</label>
                <textarea
                  name="description"
                  defaultValue={editingPackage?.description || ""}
                  rows={2}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Cocok untuk..."
                />
              </div>

              {/* Fitur (Features Included) */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Fitur Paket (Features Included)</label>
                <div className="space-y-2">
                  {featuresList.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={feature}
                        onChange={(e) => updateFeature(idx, e.target.value)}
                        placeholder="Contoh: 5 Halaman Website"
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

              <div className="grid grid-cols-3 gap-4 border-t border-gray-100 pt-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_popular"
                    name="is_popular"
                    value="true"
                    defaultChecked={editingPackage ? editingPackage.is_popular : false}
                    className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                  />
                  <label htmlFor="is_popular" className="text-sm font-medium text-gray-900">Tandai Popular</label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_public"
                    name="is_public"
                    value="true"
                    defaultChecked={editingPackage ? editingPackage.is_public !== false : true}
                    className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                  />
                  <label htmlFor="is_public" className="text-sm font-medium text-gray-900">Status Public</label>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">Urutan (Sort Order)</label>
                  <input
                    type="number"
                    name="sort_order"
                    defaultValue={editingPackage?.sort_order || "0"}
                    className="w-full rounded border border-gray-300 px-2 py-1 text-xs outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-gray-500"
                  />
                </div>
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
                  {isPending ? "Menyimpan..." : "Simpan Paket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
