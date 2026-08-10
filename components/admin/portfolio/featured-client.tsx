// ─── Presentation Layer: Featured Projects Client Component ───
// Komponen interaktif untuk daftar project featured

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { toggleFeatured, deleteProject } from "@/core/actions/portfolio";
import type {
  PortfolioProjectWithRelations,
  PortfolioCategory,
} from "@/core/types/portfolio";
import type { ClientWithRelations } from "@/core/types/clients";
import {
  Star,
  StarOff,
  ExternalLink,
  GitBranch,
  Eye,
  Trash2,
  ImageIcon,
  Trophy,
  X,
} from "lucide-react";
import { ProjectGallerySlider, ImageLightboxModal } from "./project-gallery-components";

type Props = {
  initialProjects: PortfolioProjectWithRelations[];
  categories: PortfolioCategory[];
  clients?: ClientWithRelations[];
};

export function FeaturedClient({ initialProjects, categories, clients = [] }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [viewingProject, setViewingProject] = useState<PortfolioProjectWithRelations | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  const handleRemoveFeatured = (id: string, name: string) => {
    if (!confirm(`Hapus "${name}" dari Featured?`)) return;

    startTransition(async () => {
      const result = await toggleFeatured(id, false);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success(result?.message ?? "Dihapus dari featured.");
        router.refresh();
      }
    });
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
            <Trophy size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Featured Projects
            </h1>
            <p className="mt-0.5 text-sm text-gray-500">
              Proyek unggulan yang ditampilkan di halaman utama (
              {initialProjects.length} proyek)
            </p>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
        <p className="text-sm text-amber-800">
          <span className="font-semibold">Tips:</span> Proyek featured akan
          ditampilkan secara prominent di halaman publik portfolio. Tandai proyek
          sebagai featured dari halaman{" "}
          <span className="font-medium">All Projects</span>.
        </p>
      </div>

      {/* Featured Projects Grid */}
      {initialProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-16 shadow-theme-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-50">
            <Star size={28} className="text-amber-400" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-gray-800">
            Belum ada proyek featured
          </h3>
          <p className="mt-1 text-center text-sm text-gray-500">
            Tandai proyek sebagai featured dari halaman All Projects
            <br />
            untuk menampilkannya di sini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {initialProjects.map((project) => (
            <div
              key={project.id}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-xs transition-all hover:border-gray-300 hover:shadow-theme-sm"
            >
              {/* Thumbnail */}
              <div
                onClick={() => project.thumbnail_url && setPreviewImageUrl(project.thumbnail_url)}
                className={`relative aspect-video w-full overflow-hidden bg-gray-100 ${
                  project.thumbnail_url ? "cursor-pointer group/thumb" : ""
                }`}
                title={project.thumbnail_url ? "Klik untuk preview gambar" : undefined}
              >
                {project.thumbnail_url ? (
                  <img
                    src={project.thumbnail_url}
                    alt={project.project_name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImageIcon size={36} className="text-gray-300" />
                  </div>
                )}

                {/* Featured Badge */}
                <div className="absolute left-3 top-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                    <Star size={12} className="fill-white" />
                    Featured
                  </span>
                </div>

                {/* Status Badge */}
                <div className="absolute right-3 top-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ${
                      project.status === "published"
                        ? "bg-success-500 text-white"
                        : project.status === "draft"
                          ? "bg-gray-600 text-white"
                          : "bg-warning-500 text-white"
                    }`}
                  >
                    {project.status.charAt(0).toUpperCase() +
                      project.status.slice(1)}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="text-base font-semibold text-gray-900">
                  {project.project_name}
                </h3>

                {project.short_description && (
                  <p
                    className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-gray-500"
                    title={project.short_description}
                  >
                    {project.short_description.length > 150
                      ? `${project.short_description.slice(0, 150)}...`
                      : project.short_description}
                  </p>
                )}

                {/* Category */}
                {project.categories && project.categories.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {project.categories.map((c) => (
                      <span key={c.id} className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-600">
                        {c.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Tech Stack */}
                {project.technologies.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech.id}
                        className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600"
                      >
                        {tech.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Meta Row */}
                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Eye size={14} />
                    {project.view_count} views
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setViewingProject(project)}
                      className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-brand-50 hover:text-brand-500"
                      title="Lihat Detail"
                    >
                      <Eye size={15} />
                    </button>
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-brand-500"
                        title="Live Demo"
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                        title="GitHub"
                      >
                        <GitBranch size={15} />
                      </a>
                    )}
                    <button
                      onClick={() =>
                        handleRemoveFeatured(
                          project.id,
                          project.project_name,
                        )
                      }
                      disabled={isPending}
                      className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-amber-50 hover:text-amber-500"
                      title="Hapus dari Featured"
                    >
                      <StarOff size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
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
