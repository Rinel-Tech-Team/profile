// ─── Presentation Layer: Projects Client Component ───
// Komponen interaktif untuk daftar semua project portfolio

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteProject, toggleFeatured } from "@/core/actions/portfolio";
import type {
  PortfolioProjectWithRelations,
  PortfolioCategory,
  ProjectStatus,
} from "@/core/types/portfolio";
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
} from "lucide-react";

import Swal from "sweetalert2";

type Props = {
  initialProjects: PortfolioProjectWithRelations[];
  categories: PortfolioCategory[];
};

const STATUS_LABELS: Record<ProjectStatus, { label: string; color: string }> = {
  draft: { label: "Draft", color: "bg-gray-100 text-gray-600" },
  published: { label: "Published", color: "bg-success-50 text-success-600" },
  archived: { label: "Archived", color: "bg-warning-50 text-warning-600" },
};

export function ProjectsClient({ initialProjects, categories }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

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
      categoryFilter === "all" || project.category_id === categoryFilter;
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
          </div>
        ) : (
          <div className="overflow-x-auto">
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
                {filteredProjects.map((project) => {
                  const statusInfo = STATUS_LABELS[project.status];
                  return (
                    <tr
                      key={project.id}
                      className="transition-colors hover:bg-gray-50/50"
                    >
                      {/* Project Info */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          {/* Thumbnail */}
                          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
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
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-semibold text-gray-900">
                                {project.project_name}
                              </p>
                              {project.is_featured && (
                                <Star
                                  size={14}
                                  className="flex-shrink-0 fill-amber-400 text-amber-400"
                                />
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-gray-500">
                              {project.short_description ?? "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="hidden px-5 py-4 md:table-cell">
                        {project.category ? (
                          <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600">
                            {project.category.name}
                          </span>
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
                                  className="absolute right-0 top-full z-20 mt-1 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-lg"
                                  style={{
                                    animation:
                                      "dropdownFadeIn 0.15s ease-out",
                                  }}
                                >
                                  <button
                                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 transition-colors hover:bg-gray-50"
                                    onClick={() => {
                                      setActiveDropdown(null);
                                    }}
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
    </div>
  );
}
