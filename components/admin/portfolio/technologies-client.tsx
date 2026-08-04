// ─── Presentation Layer: Technologies Client Component ───
// Komponen interaktif untuk manajemen teknologi portfolio

"use client";

import { useState, useEffect, useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  createTechnology,
  updateTechnology,
  deleteTechnology,
} from "@/core/actions/portfolio";
import type {
  PortfolioTechnology,
  TechnologyFormState,
} from "@/core/types/portfolio";
import { Plus, Search, Pencil, Trash2, X, Cpu, Globe } from "lucide-react";

import Swal from "sweetalert2";

type Props = {
  initialTechnologies: PortfolioTechnology[];
};

export function TechnologiesClient({ initialTechnologies }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTech, setEditingTech] = useState<PortfolioTechnology | null>(
    null,
  );

  // Form state for create
  const [createState, createAction, createPending] = useActionState<
    TechnologyFormState,
    FormData
  >(createTechnology, null);

  // Form state for update
  const [updateState, updateAction, updatePending] = useActionState<
    TechnologyFormState,
    FormData
  >(updateTechnology, null);

  // Handle create result
  useEffect(() => {
    if (createState?.success) {
      toast.success(createState.message);
      setIsModalOpen(false);
      router.refresh();
    } else if (createState?.error) {
      toast.error(createState.error);
    }
  }, [createState, router]);

  // Handle update result
  useEffect(() => {
    if (updateState?.success) {
      toast.success(updateState.message);
      setEditingTech(null);
      setIsModalOpen(false);
      router.refresh();
    } else if (updateState?.error) {
      toast.error(updateState.error);
    }
  }, [updateState, router]);

  const handleDelete = (id: string, name: string) => {
    Swal.fire({
      title: "Konfirmasi Hapus",
      text: `Apakah Anda yakin ingin menghapus teknologi "${name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
      reverseButtons: true,
      customClass: {
        popup: "rounded-2xl font-sans",
        confirmButton: "rounded-lg px-4 py-2.5 text-sm font-semibold",
        cancelButton: "rounded-lg px-4 py-2.5 text-sm font-medium",
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        startTransition(async () => {
          const res = await deleteTechnology(id);
          if (res?.error) {
            toast.error(res.error);
          } else {
            toast.success(res?.message ?? "Teknologi berhasil dihapus.");
            router.refresh();
          }
        });
      }
    });
  };

  const openCreateModal = () => {
    setEditingTech(null);
    setIsModalOpen(true);
  };

  const openEditModal = (tech: PortfolioTechnology) => {
    setEditingTech(tech);
    setIsModalOpen(true);
  };

  const filteredTechnologies = initialTechnologies.filter((tech) =>
    tech.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const isEditing = editingTech !== null;
  const formPending = isEditing ? updatePending : createPending;

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Technologies</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola daftar teknologi yang digunakan di proyek (
            {initialTechnologies.length} teknologi)
          </p>
        </div>
        <button
          id="add-technology-btn"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-600 active:scale-[0.98]"
        >
          <Plus size={18} />
          Tambah Teknologi
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            id="tech-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari teknologi..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      {/* Technologies Grid */}
      {filteredTechnologies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-16 shadow-theme-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
            <Cpu size={28} className="text-gray-400" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-gray-800">
            Belum ada teknologi
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchQuery
              ? "Tidak ada teknologi yang cocok dengan pencarian."
              : "Mulai dengan menambahkan teknologi pertama."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredTechnologies.map((tech) => (
            <div
              key={tech.id}
              className="group flex items-center gap-3 overflow-hidden rounded-xl border border-gray-200 bg-white px-4 py-3.5 shadow-theme-xs transition-all hover:border-gray-300 hover:shadow-theme-sm"
            >
              {/* Icon */}
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                {tech.icon_url ? (
                  <img
                    src={tech.icon_url}
                    alt={tech.name}
                    className="h-6 w-6 object-contain"
                  />
                ) : (
                  <Cpu size={18} className="text-gray-400" />
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {tech.name}
                </p>
                <p className="text-[11px] text-gray-400">/{tech.slug}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={() => openEditModal(tech)}
                  className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                  title="Edit"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => handleDelete(tech.id, tech.name)}
                  disabled={isPending}
                  className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                  title="Hapus"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add / Edit Technology */}
      {isModalOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => {
              setIsModalOpen(false);
              setEditingTech(null);
            }}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-xl"
              style={{ animation: "dropdownFadeIn 0.2s ease-out" }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  {isEditing ? "Edit Teknologi" : "Tambah Teknologi"}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingTech(null);
                  }}
                  className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <form
                action={isEditing ? updateAction : createAction}
                className="px-6 py-5"
              >
                {isEditing && (
                  <input type="hidden" name="id" value={editingTech.id} />
                )}

                {/* Name */}
                <div className="mb-4">
                  <label
                    htmlFor="tech-name"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Nama Teknologi <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="tech-name"
                    name="name"
                    type="text"
                    required
                    defaultValue={editingTech?.name ?? ""}
                    placeholder="Contoh: Next.js"
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 px-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                {/* Icon URL */}
                <div className="mb-6">
                  <label
                    htmlFor="tech-icon-url"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Icon URL
                  </label>
                  <div className="relative">
                    <Globe
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="tech-icon-url"
                      name="icon_url"
                      type="url"
                      defaultValue={editingTech?.icon_url ?? ""}
                      placeholder="https://cdn.example.com/icon.svg"
                      className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 pl-9 pr-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-gray-400">
                    Opsional. URL gambar ikon teknologi.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingTech(null);
                    }}
                    className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={formPending}
                    className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-600 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {formPending
                      ? "Menyimpan..."
                      : isEditing
                        ? "Perbarui"
                        : "Tambahkan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
