// ─── Presentation Layer: Categories Client Component ───
// Komponen interaktif untuk manajemen kategori portfolio

"use client";

import { useState, useEffect, useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/core/actions/portfolio";
import type {
  PortfolioCategory,
  CategoryFormState,
} from "@/core/types/portfolio";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Layers,
  FolderOpen,
} from "lucide-react";

import Swal from "sweetalert2";

type Props = {
  initialCategories: PortfolioCategory[];
};

export function CategoriesClient({ initialCategories }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<PortfolioCategory | null>(null);

  // Form state for create
  const [createState, createAction, createPending] = useActionState<
    CategoryFormState,
    FormData
  >(createCategory, null);

  // Form state for update
  const [updateState, updateAction, updatePending] = useActionState<
    CategoryFormState,
    FormData
  >(updateCategory, null);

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
      setEditingCategory(null);
      setIsModalOpen(false);
      router.refresh();
    } else if (updateState?.error) {
      toast.error(updateState.error);
    }
  }, [updateState, router]);

  const handleDelete = (id: string, name: string) => {
    Swal.fire({
      title: "Konfirmasi Hapus",
      text: `Apakah Anda yakin ingin menghapus kategori "${name}"?`,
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
          const res = await deleteCategory(id);
          if (res?.error) {
            toast.error(res.error);
          } else {
            toast.success(res?.message ?? "Kategori berhasil dihapus.");
            router.refresh();
          }
        });
      }
    });
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category: PortfolioCategory) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const filteredCategories = initialCategories.filter((cat) =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const isEditing = editingCategory !== null;
  const formPending = isEditing ? updatePending : createPending;

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola kategori untuk proyek portfolio ({initialCategories.length}{" "}
            kategori)
          </p>
        </div>
        <button
          id="add-category-btn"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-600 active:scale-[0.98]"
        >
          <Plus size={18} />
          Tambah Kategori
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
            id="category-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kategori..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      {/* Categories Grid */}
      {filteredCategories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-16 shadow-theme-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
            <Layers size={28} className="text-gray-400" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-gray-800">
            Belum ada kategori
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchQuery
              ? "Tidak ada kategori yang cocok dengan pencarian."
              : "Mulai dengan menambahkan kategori pertama."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => (
            <div
              key={category.id}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-theme-xs transition-all hover:border-gray-300 hover:shadow-theme-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500">
                    <FolderOpen size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {category.name}
                    </h3>
                    <p className="text-xs text-gray-400">/{category.slug}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => openEditModal(category)}
                    className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                    title="Edit"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(category.id, category.name)}
                    disabled={isPending}
                    className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                    title="Hapus"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {category.description && (
                <p className="mt-3 text-xs leading-relaxed text-gray-500">
                  {category.description}
                </p>
              )}

              <div className="mt-3 text-[11px] text-gray-400">
                Dibuat:{" "}
                {new Date(category.created_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add / Edit Category */}
      {isModalOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => {
              setIsModalOpen(false);
              setEditingCategory(null);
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
                  {isEditing ? "Edit Kategori" : "Tambah Kategori"}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingCategory(null);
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
                  <input type="hidden" name="id" value={editingCategory.id} />
                )}

                {/* Name */}
                <div className="mb-4">
                  <label
                    htmlFor="category-name"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Nama Kategori <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="category-name"
                    name="name"
                    type="text"
                    required
                    defaultValue={editingCategory?.name ?? ""}
                    placeholder="Contoh: Web App"
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 px-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                {/* Description */}
                <div className="mb-6">
                  <label
                    htmlFor="category-description"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Deskripsi
                  </label>
                  <textarea
                    id="category-description"
                    name="description"
                    rows={3}
                    defaultValue={editingCategory?.description ?? ""}
                    placeholder="Deskripsi singkat tentang kategori..."
                    className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50/80 px-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingCategory(null);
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
