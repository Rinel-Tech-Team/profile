// ─── Presentation Layer: Featured Projects Client Component ───
// Komponen interaktif untuk daftar project featured

"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { toggleFeatured, deleteProject } from "@/core/actions/portfolio";
import type {
  PortfolioProjectWithRelations,
  PortfolioCategory,
} from "@/core/types/portfolio";
import {
  Star,
  StarOff,
  ExternalLink,
  GitBranch,
  Eye,
  Trash2,
  ImageIcon,
  Trophy,
} from "lucide-react";

type Props = {
  initialProjects: PortfolioProjectWithRelations[];
  categories: PortfolioCategory[];
};

export function FeaturedClient({ initialProjects, categories }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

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
              <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
                {project.thumbnail_url ? (
                  <img
                    src={project.thumbnail_url}
                    alt={project.project_name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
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
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-gray-500">
                    {project.short_description}
                  </p>
                )}

                {/* Category */}
                {project.category && (
                  <div className="mt-3">
                    <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-600">
                      {project.category.name}
                    </span>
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
    </div>
  );
}
