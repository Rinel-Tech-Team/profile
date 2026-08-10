// ─── Presentation Layer: Projects Client Component ───
// Komponen interaktif untuk daftar semua project portfolio

"use client";

import { useState, useEffect, useActionState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  createProject,
  updateProject,
  deleteProject,
  toggleFeatured,
} from "@/core/actions/portfolio";
import type {
  PortfolioProjectWithRelations,
  PortfolioCategory,
  PortfolioTechnology,
  ProjectStatus,
  ProjectFormState,
} from "@/core/types/portfolio";
import type { ClientWithRelations } from "@/core/types/clients";
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  ExternalLink,
  GitBranch,
  Star,
  StarOff,
  Eye,
  Filter,
  MoreVertical,
  ImageIcon,
  X,
  Globe,
  Code2,
  Link2,
  User,
  Images,
  FileSearch,
} from "lucide-react";
import { useProjectStore } from "@/stores/portfolio-store";
import { ProjectGallerySlider, ImageLightboxModal } from "./project-gallery-components";

import Swal from "sweetalert2";

type Props = {
  initialProjects: PortfolioProjectWithRelations[];
  categories: PortfolioCategory[];
  technologies?: PortfolioTechnology[];
  clients?: ClientWithRelations[];
};

const STATUS_LABELS: Record<ProjectStatus, { label: string; color: string }> = {
  draft: { label: "Draft", color: "bg-gray-100 text-gray-600" },
  published: { label: "Published", color: "bg-emerald-50 text-emerald-600 border border-emerald-200" },
  archived: { label: "Archived", color: "bg-amber-50 text-amber-600 border border-amber-200" },
};

export function ProjectsClient({
  initialProjects,
  categories,
  technologies = [],
  clients = [],
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [viewingProject, setViewingProject] = useState<PortfolioProjectWithRelations | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    activeDropdown,
    setActiveDropdown,
    isModalOpen,
    setIsModalOpen,
    editingProject,
    setEditingProject,
    selectedTechIds,
    setSelectedTechIds,
    selectedCategoryIds,
    setSelectedCategoryIds,
    toggleCategorySelection,
    featuresList,
    setFeaturesList,
    addFeature,
    updateFeature,
    removeFeature,
    galleryItems,
    setGalleryItems,
    addGalleryItem,
    removeGalleryItem,
    thumbnailUrl,
    setThumbnailUrl,
    thumbnailFile,
    setThumbnailFile,
    toggleTechSelection,
    resetForm,
  } = useProjectStore();

  // Form State for Create
  const [createState, createAction, createPending] = useActionState<
    ProjectFormState,
    FormData
  >(createProject, null);

  // Form State for Update
  const [updateState, updateAction, updatePending] = useActionState<
    ProjectFormState,
    FormData
  >(updateProject, null);

  // Handle Create Result
  useEffect(() => {
    if (createState?.success) {
      toast.success(createState.message);
      resetForm();
      router.refresh();
    } else if (createState?.error) {
      toast.error(createState.error);
    }
  }, [createState, router]);

  // Handle Update Result
  useEffect(() => {
    if (updateState?.success) {
      toast.success(updateState.message);
      resetForm();
      router.refresh();
    } else if (updateState?.error) {
      toast.error(updateState.error);
    }
  }, [updateState, router]);

  // Sync gallery files to hidden input for form submission
  useEffect(() => {
    if (galleryInputRef.current) {
      const dt = new DataTransfer();
      galleryItems.forEach(item => {
        if (item.file) dt.items.add(item.file);
      });
      galleryInputRef.current.files = dt.files;
    }
  }, [galleryItems]);

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (project: PortfolioProjectWithRelations) => {
    setActiveDropdown(null);
    setEditingProject(project);
    setSelectedTechIds(project.technologies.map((t) => t.id));
    setSelectedCategoryIds(project.categories?.map((c) => c.id) || []);
    setFeaturesList(project.features?.length ? project.features : [""]);
    setGalleryItems(
      project.gallery_images.map((img) => ({ url: img.image_url, file: null }))
    );
    setThumbnailUrl(project.thumbnail_url);
    setThumbnailFile(null);
    setIsModalOpen(true);
  };



  // Filter projects
  const filteredProjects = initialProjects.filter((project) => {
    const matchesSearch =
      project.project_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (project.short_description ?? "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || project.status === statusFilter;
    const matchesCategory =
      categoryFilter === "all" || (project.categories && project.categories.some((c) => c.id === categoryFilter));
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleDelete = (id: string, name: string) => {
    setActiveDropdown(null);
    Swal.fire({
      title: "Konfirmasi Hapus",
      text: `Apakah Anda yakin ingin menghapus proyek "${name}"?`,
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
          const res = await deleteProject(id);
          if (res?.error) {
            toast.error(res.error);
          } else {
            toast.success(res?.message ?? "Proyek berhasil dihapus.");
            router.refresh();
          }
        });
      }
    });
  };

  const handleToggleFeatured = (id: string, currentFeatured: boolean) => {
    startTransition(async () => {
      const result = await toggleFeatured(id, !currentFeatured);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success(result?.message ?? "Status featured diubah.");
        router.refresh();
      }
    });
    setActiveDropdown(null);
  };

  const isEditing = editingProject !== null;
  const formPending = isEditing ? updatePending : createPending;

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Projects</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola semua proyek portfolio Anda ({initialProjects.length} proyek)
          </p>
        </div>
        <button
          id="add-project-btn"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-600 active:scale-[0.98]"
        >
          <Plus size={18} />
          Tambah Proyek
        </button>
      </div>

      {/* Filters Bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-theme-xs sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            id="project-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari proyek..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 pl-10 pr-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400" />
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-lg border border-gray-200 bg-gray-50/80 px-3 text-sm text-gray-700 outline-none transition-all focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
          >
            <option value="all">Semua Status</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {/* Category Filter */}
        <select
          id="category-filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 rounded-lg border border-gray-200 bg-gray-50/80 px-3 text-sm text-gray-700 outline-none transition-all focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
        >
          <option value="all">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Projects Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-xs">
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <ImageIcon size={28} className="text-gray-400" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-gray-800">
              Belum ada proyek
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchQuery || statusFilter !== "all" || categoryFilter !== "all"
                ? "Tidak ada proyek yang cocok dengan filter."
                : "Mulai dengan menambahkan proyek pertama Anda."}
            </p>
            {!searchQuery && statusFilter === "all" && categoryFilter === "all" && (
              <button
                onClick={openCreateModal}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-600"
              >
                <Plus size={16} />
                Tambah Proyek Pertama
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Proyek
                  </th>
                  <th className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 md:table-cell">
                    Kategori
                  </th>
                  <th className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 lg:table-cell">
                    Tech Stack
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="hidden px-5 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 sm:table-cell">
                    Views
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProjects.map((project, index) => {
                  const statusInfo = STATUS_LABELS[project.status];
                  const isLastRow = index >= filteredProjects.length - 2 && filteredProjects.length > 3;
                  return (
                    <tr
                      key={project.id}
                      className="transition-colors hover:bg-gray-50/50"
                    >
                      {/* Project Info */}
                      <td className="px-5 py-4 max-w-xs md:max-w-md">
                        <div className="flex items-center gap-3.5">
                          {/* Thumbnail */}
                          <div
                            onClick={() => project.thumbnail_url && setPreviewImageUrl(project.thumbnail_url)}
                            className={`flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-100 ${
                              project.thumbnail_url ? "cursor-pointer hover:opacity-85 hover:border-brand-400 transition-all" : ""
                            }`}
                            title={project.thumbnail_url ? "Klik untuk preview gambar" : undefined}
                          >
                            {project.thumbnail_url ? (
                              <img
                                src={project.thumbnail_url}
                                alt={project.project_name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon
                                size={20}
                                className="text-gray-400"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-semibold text-gray-900" title={project.project_name}>
                                {project.project_name}
                              </p>
                              {project.is_featured && (
                                <Star
                                  size={14}
                                  className="flex-shrink-0 fill-amber-400 text-amber-400"
                                />
                              )}
                            </div>
                            <p
                              className="mt-0.5 text-xs text-gray-500 line-clamp-2"
                              title={project.short_description ?? undefined}
                            >
                              {project.short_description
                                ? project.short_description.length > 150
                                  ? `${project.short_description.slice(0, 150)}...`
                                  : project.short_description
                                : "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="hidden px-5 py-4 md:table-cell">
                        {project.categories && project.categories.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {project.categories.map((c) => (
                              <span key={c.id} className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600">
                                {c.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>

                      {/* Tech Stack */}
                      <td className="hidden px-5 py-4 lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {project.technologies.slice(0, 3).map((tech) => (
                            <span
                              key={tech.id}
                              className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600"
                            >
                              {tech.name}
                            </span>
                          ))}
                          {project.technologies.length > 3 && (
                            <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">
                              +{project.technologies.length - 3}
                            </span>
                          )}
                          {project.technologies.length === 0 && (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${statusInfo.color}`}
                        >
                          {statusInfo.label}
                        </span>
                      </td>

                      {/* Views */}
                      <td className="hidden px-5 py-4 text-center sm:table-cell">
                        <div className="flex items-center justify-center gap-1 text-sm text-gray-500">
                          <Eye size={14} />
                          {project.view_count}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="relative flex items-center justify-end gap-1">
                          {project.live_url && (
                            <a
                              href={project.live_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                              title="Live URL"
                            >
                              <ExternalLink size={16} />
                            </a>
                          )}
                          {project.github_url && (
                            <a
                              href={project.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                              title="GitHub"
                            >
                              <GitBranch size={16} />
                            </a>
                          )}

                          <button
                            onClick={() => setViewingProject(project)}
                            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-brand-50 hover:text-brand-500"
                            title="Detail"
                          >
                            <Eye size={16} />
                          </button>

                          {/* More Actions Dropdown */}
                          <div className="relative">
                            <button
                              onClick={() =>
                                setActiveDropdown(
                                  activeDropdown === project.id
                                    ? null
                                    : project.id,
                                )
                              }
                              className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                            >
                              <MoreVertical size={16} />
                            </button>

                            {activeDropdown === project.id && (
                              <>
                                <div
                                  className="fixed inset-0 z-10"
                                  onClick={() => setActiveDropdown(null)}
                                />
                                <div
                                  className={`absolute right-0 z-20 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-lg ${isLastRow ? "bottom-full mb-1" : "top-full mt-1"
                                    }`}
                                  style={{
                                    animation:
                                      "dropdownFadeIn 0.15s ease-out",
                                  }}
                                >
                                  <button
                                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 transition-colors hover:bg-gray-50"
                                    onClick={() => openEditModal(project)}
                                  >
                                    <Pencil size={15} />
                                    Edit
                                  </button>
                                  <button
                                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 transition-colors hover:bg-gray-50"
                                    onClick={() =>
                                      handleToggleFeatured(
                                        project.id,
                                        project.is_featured,
                                      )
                                    }
                                    disabled={isPending}
                                  >
                                    {project.is_featured ? (
                                      <>
                                        <StarOff size={15} />
                                        Hapus Featured
                                      </>
                                    ) : (
                                      <>
                                        <Star size={15} />
                                        Set Featured
                                      </>
                                    )}
                                  </button>
                                  <div className="border-t border-gray-100" />
                                  <button
                                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 transition-colors hover:bg-red-50"
                                    onClick={() =>
                                      handleDelete(
                                        project.id,
                                        project.project_name,
                                      )
                                    }
                                    disabled={isPending}
                                  >
                                    <Trash2 size={15} />
                                    Hapus
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Add / Edit Project */}
      {isModalOpen && (
        <>
          {/* Backdrop Overlay */}
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => resetForm()}
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <div
              className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-gray-200 bg-white shadow-theme-xl"
              style={{ animation: "dropdownFadeIn 0.2s ease-out" }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 flex-shrink-0">
                <h2 className="text-lg font-semibold text-gray-900">
                  {isEditing ? "Edit Proyek" : "Tambah Proyek Baru"}
                </h2>
                <button
                  onClick={() => resetForm()}
                  className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form Scrollable Body */}
              <form
                action={isEditing ? updateAction : createAction}
                className="flex-1 overflow-y-auto px-6 py-5 space-y-4"
              >
                {isEditing && (
                  <input type="hidden" name="id" value={editingProject.id} />
                )}

                {/* Hidden input for selected technology IDs */}
                {selectedTechIds.map((techId) => (
                  <input
                    key={techId}
                    type="hidden"
                    name="technology_ids"
                    value={techId}
                  />
                ))}

                {/* Hidden input for selected category IDs */}
                {selectedCategoryIds.map((catId) => (
                  <input
                    key={`cat-${catId}`}
                    type="hidden"
                    name="category_ids"
                    value={catId}
                  />
                ))}

                {/* Project Name */}
                <div>
                  <label
                    htmlFor="project_name"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Nama Proyek <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="project_name"
                    name="project_name"
                    type="text"
                    required
                    defaultValue={editingProject?.project_name ?? ""}
                    placeholder="Contoh: Marketplace E-Commerce Admin"
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 px-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                {/* Slug URL */}
                <div>
                  <label
                    htmlFor="slug"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Slug URL
                  </label>
                  <div className="relative">
                    <Link2
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="slug"
                      name="slug"
                      type="text"
                      defaultValue={editingProject?.slug ?? ""}
                      placeholder="auto-generated-dari-nama"
                      className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 pl-9 pr-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-gray-400">
                    Kosongkan untuk generate otomatis dari nama proyek
                  </p>
                </div>

                {/* Grid: Category & Status */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Category */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Kategori (Multi-select)
                    </label>
                    <div className="flex flex-wrap gap-2 rounded-lg border border-gray-200 bg-gray-50/50 p-3 max-h-36 overflow-y-auto">
                      {categories.map((cat) => {
                        const isSelected = selectedCategoryIds.includes(cat.id);
                        return (
                          <button
                            type="button"
                            key={cat.id}
                            onClick={() => toggleCategorySelection(cat.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                              isSelected
                                ? "bg-brand-500 text-white shadow-xs"
                                : "bg-white text-gray-700 border border-gray-200 hover:border-brand-300"
                            }`}
                          >
                            {cat.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <label
                      htmlFor="status"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Status
                    </label>
                    <select
                      id="status"
                      name="status"
                      defaultValue={editingProject?.status ?? "draft"}
                      className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 px-3 text-sm text-gray-700 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>

                {/* Client (Optional) */}
                <div>
                  <label
                    htmlFor="client_id"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Klien (Opsional)
                  </label>
                  <select
                    id="client_id"
                    name="client_id"
                    defaultValue={editingProject?.client_id ?? ""}
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 px-3 text-sm text-gray-700 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                  >
                    <option value="">Pilih Klien</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.company_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Short Description */}
                <div>
                  <label
                    htmlFor="short_description"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Deskripsi Singkat
                  </label>
                  <textarea
                    id="short_description"
                    name="short_description"
                    rows={3}
                    defaultValue={editingProject?.short_description ?? ""}
                    placeholder="Ringkasan singkat mengenai proyek ini..."
                    className="w-full rounded-lg border border-gray-200 bg-gray-50/80 p-3 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                {/* Grid: Thumbnail URL & Duration */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Thumbnail Upload */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Gambar Thumbnail
                    </label>
                    <input type="hidden" name="existing_thumbnail_url" value={thumbnailUrl ?? ""} />
                    
                    <div className="flex items-center gap-3">
                      {(thumbnailFile || thumbnailUrl) && (
                        <div className="relative h-10 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200">
                          <img 
                            src={thumbnailFile ? URL.createObjectURL(thumbnailFile) : (thumbnailUrl as string)} 
                            alt="Thumbnail" 
                            className="h-full w-full object-cover" 
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setThumbnailUrl(null);
                              setThumbnailFile(null);
                            }}
                            className="absolute -right-0 -top-0 rounded-bl-lg bg-red-500 p-0.5 text-white opacity-80 hover:opacity-100"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      )}
                      <label className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-brand-300 bg-brand-50 px-4 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-100">
                        <ImageIcon size={16} />
                        {(thumbnailFile || thumbnailUrl) ? "Ganti Thumbnail" : "Upload Thumbnail"}
                        <input
                          type="file"
                          name="thumbnail_file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setThumbnailFile(e.target.files[0]);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Project Duration */}
                  <div>
                    <label
                      htmlFor="project_duration"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Durasi Pengerjaan
                    </label>
                    <input
                      id="project_duration"
                      name="project_duration"
                      type="text"
                      defaultValue={editingProject?.project_duration ?? ""}
                      placeholder="Contoh: 2 Bulan / Q3 2026"
                      className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 px-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                </div>

                {/* Features Dynamic List */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Fitur Proyek (Features)
                  </label>
                  <div className="space-y-2">
                    {featuresList.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          name="features"
                          type="text"
                          required
                          value={feature}
                          onChange={(e) => updateFeature(idx, e.target.value)}
                          placeholder={`Fitur ${idx + 1} (Contoh: Autentikasi Multi-role)`}
                          className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 px-4 text-sm text-gray-700 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                        />
                        {featuresList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeFeature(idx)}
                            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addFeature}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-xs font-medium text-gray-500 transition-colors hover:border-brand-300 hover:text-brand-500"
                    >
                      <Plus size={14} />
                      Tambah Fitur
                    </button>
                  </div>
                </div>

                {/* Grid: Live URL & Github URL */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Live URL */}
                  <div>
                    <label
                      htmlFor="live_url"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Live URL (Website)
                    </label>
                    <div className="relative">
                      <ExternalLink
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        id="live_url"
                        name="live_url"
                        type="url"
                        defaultValue={editingProject?.live_url ?? ""}
                        placeholder="Opsional (https://...)"
                        className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 pl-9 pr-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                      />
                    </div>
                  </div>

                  {/* Github URL */}
                  <div>
                    <label
                      htmlFor="github_url"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      GitHub Repository URL
                    </label>
                    <div className="relative">
                      <GitBranch
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        id="github_url"
                        name="github_url"
                        type="url"
                        defaultValue={editingProject?.github_url ?? ""}
                        placeholder="Opsional (https://github.com/...)"
                        className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/80 pl-9 pr-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100"
                      />
                    </div>
                  </div>
                </div>

                {/* Technologies Selector */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Teknologi yang Digunakan
                  </label>
                  {technologies.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">
                      Belum ada teknologi yang terdaftar. Tambahkan teknologi di menu Technologies.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2 rounded-lg border border-gray-200 bg-gray-50/50 p-3 max-h-36 overflow-y-auto">
                      {technologies.map((tech) => {
                        const isSelected = selectedTechIds.includes(tech.id);
                        return (
                          <button
                            type="button"
                            key={tech.id}
                            onClick={() => toggleTechSelection(tech.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${isSelected
                              ? "bg-brand-500 text-white shadow-xs"
                              : "bg-white text-gray-700 border border-gray-200 hover:border-brand-300"
                              }`}
                          >
                            <Code2 size={12} />
                            {tech.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Gallery Images (Multiple Uploads) */}
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700">
                    <Images size={15} className="text-gray-500" />
                    Screenshot / Gallery Images
                  </label>
                  
                  {/* Hidden inputs for existing gallery URLs so they are kept */}
                  {galleryItems.map((item, idx) => {
                    if (!item.file) {
                      return <input key={`exist-${idx}`} type="hidden" name="existing_gallery_urls" value={item.url} />
                    }
                    return null;
                  })}
                  
                  {/* Hidden file input for new gallery files */}
                  <input type="file" name="new_gallery_files" multiple className="hidden" ref={galleryInputRef} />

                  <div className="space-y-3">
                    {galleryItems.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {galleryItems.map((item, idx) => (
                          <div key={idx} className="group relative aspect-video overflow-hidden rounded-lg border border-gray-200">
                            <img 
                              src={item.file ? URL.createObjectURL(item.file) : item.url} 
                              alt={`Gallery ${idx + 1}`} 
                              className="h-full w-full object-cover" 
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100" />
                            <button
                              type="button"
                              onClick={() => removeGalleryItem(idx)}
                              className="absolute right-2 top-2 rounded-full bg-red-500 p-1.5 text-white opacity-0 shadow-lg transition-opacity hover:bg-red-600 group-hover:opacity-100"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-gray-50/50 px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600">
                      <Plus size={16} />
                      Upload Screenshot/Gallery
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files) {
                            Array.from(e.target.files).forEach((file) => {
                              addGalleryItem(URL.createObjectURL(file), file);
                            });
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* SEO Section */}
                <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <FileSearch size={16} className="text-gray-500" />
                    <h3 className="text-sm font-semibold text-gray-700">SEO Settings</h3>
                  </div>

                  {/* SEO Title */}
                  <div>
                    <label
                      htmlFor="seo_title"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Meta Title
                    </label>
                    <input
                      id="seo_title"
                      name="seo_title"
                      type="text"
                      defaultValue={editingProject?.seo_title ?? ""}
                      placeholder="Judul SEO untuk halaman proyek"
                      className="h-10 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
                    />
                    <p className="mt-1 text-[11px] text-gray-400">
                      Rekomendasi: 50–60 karakter
                    </p>
                  </div>

                  {/* SEO Description */}
                  <div>
                    <label
                      htmlFor="seo_description"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Meta Description
                    </label>
                    <textarea
                      id="seo_description"
                      name="seo_description"
                      rows={2}
                      defaultValue={editingProject?.seo_description ?? ""}
                      placeholder="Deskripsi singkat untuk mesin pencari..."
                      className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
                    />
                    <p className="mt-1 text-[11px] text-gray-400">
                      Rekomendasi: 150–160 karakter
                    </p>
                  </div>
                </div>

                {/* Checkbox: Is Featured */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    id="is_featured"
                    name="is_featured"
                    type="checkbox"
                    value="true"
                    defaultChecked={editingProject?.is_featured ?? false}
                    className="h-4 w-full max-w-[1rem] rounded border-gray-300 text-brand-500 focus:ring-brand-400"
                  />
                  <label
                    htmlFor="is_featured"
                    className="text-sm font-medium text-gray-700 select-none cursor-pointer flex items-center gap-1.5"
                  >
                    <Star size={15} className="text-amber-500 fill-amber-400" />
                    Tampilkan sebagai Proyek Unggulan (Featured)
                  </label>
                </div>

                {/* Footer Action Buttons */}
                <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4 mt-6">
                  <button
                    type="button"
                    onClick={() => resetForm()}
                    className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={formPending}
                    className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-600 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {formPending
                      ? "Menyimpan..."
                      : isEditing
                        ? "Perbarui Proyek"
                        : "Tambahkan Proyek"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Detail Modal */}
      {viewingProject && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setViewingProject(null)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-theme-xl"
              style={{ animation: "dropdownFadeIn 0.2s ease-out" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 sticky top-0 bg-white/95 backdrop-blur z-10">
                <h2 className="text-lg font-semibold text-gray-900">
                  Detail Proyek
                </h2>
                <button
                  onClick={() => setViewingProject(null)}
                  className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6">
                <div className="flex flex-col gap-6">
                  {viewingProject.thumbnail_url && (
                    <img src={viewingProject.thumbnail_url} alt="Thumbnail" className="w-full h-auto rounded-lg object-cover aspect-video bg-gray-100" />
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{viewingProject.project_name}</h3>
                    {viewingProject.short_description && (
                      <p className="text-sm text-gray-600">{viewingProject.short_description}</p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {viewingProject.client_id && (
                      <div className="col-span-2">
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Klien</h4>
                        <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-sm font-medium text-blue-700 border border-blue-100">
                          {clients.find(c => c.id === viewingProject.client_id)?.company_name || "Unknown Client"}
                        </span>
                      </div>
                    )}
                    <div>
                      <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Kategori</h4>
                      <div className="flex flex-wrap gap-1">
                        {viewingProject.categories && viewingProject.categories.length > 0 ? viewingProject.categories.map(c => (
                          <span key={c.id} className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600">{c.name}</span>
                        )) : <span className="text-sm text-gray-500">—</span>}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tech Stack</h4>
                      <div className="flex flex-wrap gap-1">
                        {viewingProject.technologies.length > 0 ? viewingProject.technologies.map(t => (
                          <span key={t.id} className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">{t.name}</span>
                        )) : <span className="text-sm text-gray-500">—</span>}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Fitur Utama</h4>
                    {viewingProject.features && viewingProject.features.length > 0 && viewingProject.features[0] !== "" ? (
                      <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                        {viewingProject.features.map((f, i) => <li key={i}>{f}</li>)}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500">Tidak ada fitur yang dicatat.</p>
                    )}
                  </div>

                  {(viewingProject.live_url || viewingProject.github_url) && (
                    <div className="flex gap-3 pt-2">
                      {viewingProject.live_url && (
                        <a href={viewingProject.live_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-600 hover:bg-brand-100">
                          <ExternalLink size={16} /> Live Demo
                        </a>
                      )}
                      {viewingProject.github_url && (
                        <a href={viewingProject.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800">
                          <GitBranch size={16} /> Source Code
                        </a>
                      )}
                    </div>
                  )}

                  <div className="pt-4 border-t border-gray-100">
                    <ProjectGallerySlider
                      images={viewingProject.gallery_images || []}
                      thumbnailUrl={viewingProject.thumbnail_url}
                      projectName={viewingProject.project_name}
                      onImageClick={(url) => setPreviewImageUrl(url)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Image Lightbox Modal */}
      <ImageLightboxModal
        imageUrl={previewImageUrl}
        title="Preview Gambar Proyek"
        onClose={() => setPreviewImageUrl(null)}
      />
    </div>
  );
}
