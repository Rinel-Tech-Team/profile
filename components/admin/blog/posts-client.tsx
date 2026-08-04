"use client";

import { useState, useEffect, useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createBlogPost, updateBlogPost, deleteBlogPost } from "@/core/actions/blog";
import type { BlogPostWithRelations, BlogCategory, BlogTag, BlogPostFormState, BlogPostStatus } from "@/core/types/blog";
import { Plus, Search, Trash2, X, MoreVertical, Pencil, ExternalLink, ImageIcon, Filter, Hash, Eye, Clock, CalendarDays } from "lucide-react";
import Swal from "sweetalert2";
import TiptapEditor from "./tiptap-editor";
import { useBlogStore } from "@/stores/blog-store";

const STATUS_LABELS: Record<BlogPostStatus, { label: string; color: string }> = {
  draft: { label: "Draft", color: "bg-gray-100 text-gray-700" },
  published: { label: "Published", color: "bg-success-50 text-success-700" },
  scheduled: { label: "Scheduled", color: "bg-warning-50 text-warning-700" },
};

type Props = {
  initialPosts: BlogPostWithRelations[];
  categories: BlogCategory[];
  tags: BlogTag[];
  title: string;
};

export function BlogPostsClient({ initialPosts, categories, tags, title }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [viewingPost, setViewingPost] = useState<BlogPostWithRelations | null>(null);

  const {
    isModalOpen,
    setIsModalOpen,
    selectedTagIds,
    setSelectedTagIds,
    toggleTagSelection,
    editorContent,
    setEditorContent,
    featuredImageUrl,
    setFeaturedImageUrl,
    featuredImageFile,
    setFeaturedImageFile,
    selectedCategoryIds,
    setSelectedCategoryIds,
    toggleCategorySelection,
    authorName,
    setAuthorName,
    resetForm,
  } = useBlogStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [editingPost, setEditingPost] = useState<BlogPostWithRelations | null>(null);

  const [createState, createAction, createPending] = useActionState<BlogPostFormState, FormData>(createBlogPost, null);
  const [updateState, updateAction, updatePending] = useActionState<BlogPostFormState, FormData>(updateBlogPost, null);

  useEffect(() => {
    if (createState?.success) {
      toast.success(createState.message);
      resetForm();
      setIsModalOpen(false);
      router.refresh();
    } else if (createState?.error) {
      toast.error(createState.error);
    }
  }, [createState, router, resetForm, setIsModalOpen]);

  useEffect(() => {
    if (updateState?.success) {
      toast.success(updateState.message);
      resetForm();
      setIsModalOpen(false);
      router.refresh();
    } else if (updateState?.error) {
      toast.error(updateState.error);
    }
  }, [updateState, router, resetForm, setIsModalOpen]);

  const openCreateModal = () => {
    resetForm();
    setEditingPost(null);
    setIsModalOpen(true);
  };

  const openEditModal = (post: BlogPostWithRelations) => {
    resetForm();
    setEditingPost(post);
    setEditorContent(post.content || "");
    setFeaturedImageUrl(post.featured_image_url);
    setSelectedTagIds(post.tags.map((t) => t.id));
    setSelectedCategoryIds(post.categories?.map((c) => c.id) || []);
    setIsModalOpen(true);
  };

  const filteredPosts = initialPosts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || post.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || post.categories?.some(c => c.id === categoryFilter);
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleDelete = (id: string, title: string) => {
    setActiveDropdown(null);
    Swal.fire({
      title: "Konfirmasi Hapus",
      text: `Yakin ingin menghapus artikel "${title}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        startTransition(async () => {
          const res = await deleteBlogPost(id);
          if (res?.error) toast.error(res.error);
          else {
            toast.success(res?.message ?? "Artikel dihapus.");
            router.refresh();
          }
        });
      }
    });
  };

  const isEditing = editingPost !== null;
  const formPending = isEditing ? updatePending : createPending;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola artikel blog Anda ({initialPosts.length} artikel)
          </p>
        </div>
        <button onClick={openCreateModal} className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-600">
          <Plus size={18} /> Buat Artikel
        </button>
      </div>

      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-theme-xs sm:flex-row sm:items-center text-gray-900">
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari artikel..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-300 text-gray-900">
          <option value="all">Semua Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
        </select>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-10 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-300 text-gray-900">
          <option value="all">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-xs">
        {filteredPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100"><ImageIcon size={28} className="text-gray-400" /></div>
            <h3 className="mt-4 font-semibold text-gray-800">Belum ada artikel</h3>
          </div>
        ) : (
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3.5">Artikel</th>
                  <th className="px-5 py-3.5 hidden md:table-cell">Kategori</th>
                  <th className="px-5 py-3.5 hidden lg:table-cell">Tags</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPosts.map((post) => {
                  const statusInfo = STATUS_LABELS[post.status];
                  return (
                    <tr key={post.id} className="hover:bg-gray-50/50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="flex h-12 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded border border-gray-200 bg-gray-100">
                            {post.featured_image_url ? (
                              <img src={post.featured_image_url} alt={post.title} className="h-full w-full object-cover" />
                            ) : <ImageIcon size={20} className="text-gray-400" />}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900 line-clamp-1">{post.title}</p>
                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                              <span className="flex items-center gap-1"><Eye size={12} /> {post.view_count} views</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-5 py-4 md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {post.categories && post.categories.length > 0 ? (
                            post.categories.slice(0, 2).map(c => (
                              <span key={c.id} className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600">{c.name}</span>
                            ))
                          ) : <span className="text-gray-400">—</span>}
                          {post.categories && post.categories.length > 2 && <span className="text-[11px] text-gray-500">+{post.categories.length - 2}</span>}
                        </div>
                      </td>
                      <td className="hidden px-5 py-4 lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {post.tags.slice(0, 3).map(tag => (
                            <span key={tag.id} className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">#{tag.name}</span>
                          ))}
                          {post.tags.length > 3 && <span className="text-[11px] text-gray-500">+{post.tags.length - 3}</span>}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusInfo.color}`}>{statusInfo.label}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="relative flex items-center justify-end gap-1">
                          <button onClick={() => setViewingPost(post)} className="rounded-lg p-1.5 text-gray-400 hover:bg-brand-50 hover:text-brand-500"><Eye size={16} /></button>
                          <div className="relative">
                            <button onClick={() => setActiveDropdown(activeDropdown === post.id ? null : post.id)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"><MoreVertical size={16} /></button>
                            {activeDropdown === post.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveDropdown(null)} />
                                <div className="absolute right-0 top-full z-20 mt-1 w-36 rounded-xl border border-gray-100 bg-white p-1 shadow-lg">
                                  <button onClick={() => { setActiveDropdown(null); openEditModal(post); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"><Pencil size={14} /> Edit</button>
                                  <button onClick={() => handleDelete(post.id, post.title)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><Trash2 size={14} /> Hapus</button>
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

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[95vh] overflow-hidden rounded-2xl bg-white shadow-xl flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">{isEditing ? "Edit Artikel" : "Buat Artikel Baru"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded p-1 text-gray-400 hover:bg-gray-100"><X size={20} /></button>
            </div>

            <form action={isEditing ? updateAction : createAction} className="flex-1 overflow-y-auto px-6 py-5 space-y-5 custom-scrollbar">
              {isEditing && <input type="hidden" name="id" value={editingPost.id} />}
              <input type="hidden" name="content" value={editorContent} />
              {selectedTagIds.map(t => <input key={t} type="hidden" name="tag_ids" value={t} />)}
              {selectedCategoryIds.map(c => <input key={c} type="hidden" name="category_ids" value={c} />)}
              {isEditing && editingPost?.featured_image_url && <input type="hidden" name="existing_image_url" value={editingPost.featured_image_url} />}

              {/* Title & Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-900">Judul Artikel <span className="text-red-500">*</span></label>
                  <input name="title" required defaultValue={editingPost?.title} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-900">Slug (Opsional)</label>
                  <input name="slug" defaultValue={editingPost?.slug} placeholder="Otomatis dari judul" className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400" />
                </div>
              </div>

              {/* Slug & Excerpt */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-900">Author Name</label>
                  <input name="author_name" defaultValue={editingPost?.author_name || "Rinel Tech Team"} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-900">Status</label>
                  <select name="status" defaultValue={editingPost?.status || "draft"} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
              </div>

              {/* Excerpt */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-900">Ringkasan (Excerpt)</label>
                <textarea name="excerpt" rows={2} defaultValue={editingPost?.excerpt || ""} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-900">Tags</label>
                  <div className="flex flex-wrap gap-2 border border-gray-300 rounded-lg p-2 max-h-32 overflow-y-auto bg-white">
                    {tags.map(tag => {
                      const isSelected = selectedTagIds.includes(tag.id);
                      return (
                        <button type="button" key={tag.id} onClick={() => toggleTagSelection(tag.id)} className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${isSelected ? "bg-brand-500 text-white border-brand-500" : "bg-gray-50 text-gray-700 hover:border-brand-300"}`}>
                          <Hash size={12} className="inline mr-1" />{tag.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-900">Kategori</label>
                  <div className="flex flex-wrap gap-2 border border-gray-300 rounded-lg p-2 max-h-32 overflow-y-auto bg-white">
                    {categories.map(cat => {
                      const isSelected = selectedCategoryIds.includes(cat.id);
                      return (
                        <button type="button" key={cat.id} onClick={() => toggleCategorySelection(cat.id)} className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${isSelected ? "bg-brand-500 text-white border-brand-500" : "bg-gray-50 text-gray-700 hover:border-brand-300"}`}>
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Featured Image */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-900">Featured Image</label>
                <div className="flex items-center gap-3">
                  {(featuredImageFile || featuredImageUrl) && (
                    <div className="relative h-16 w-24 overflow-hidden rounded border border-gray-200">
                      <img src={featuredImageFile ? URL.createObjectURL(featuredImageFile) : (featuredImageUrl as string)} className="h-full w-full object-cover" />
                      <button type="button" onClick={() => { setFeaturedImageUrl(null); setFeaturedImageFile(null); }} className="absolute right-0 top-0 bg-red-500 p-0.5 text-white opacity-80 hover:opacity-100 rounded-bl-md"><X size={12} /></button>
                    </div>
                  )}
                  <label className="flex h-10 px-4 cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-gray-400 text-sm font-medium text-gray-600 hover:bg-gray-50">
                    <ImageIcon size={16} /> {featuredImageFile || featuredImageUrl ? "Ganti Gambar" : "Upload Gambar"}
                    <input type="file" name="featured_image" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) setFeaturedImageFile(e.target.files[0]); }} />
                  </label>
                </div>
              </div>

              {/* Rich Text Editor */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-900">Konten Artikel <span className="text-red-500">*</span></label>
                <TiptapEditor content={editorContent} onChange={setEditorContent} />
              </div>

              {/* SEO */}
              <div className="space-y-3 p-4 border border-gray-200 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-semibold text-gray-900">SEO Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-900">Meta Title</label>
                    <input name="seo_title" defaultValue={editingPost?.seo_title || ""} className="w-full rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-900">Meta Description</label>
                    <input name="seo_description" defaultValue={editingPost?.seo_description || ""} className="w-full rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm rounded bg-gray-100 hover:bg-gray-200">Batal</button>
                <button type="submit" disabled={formPending} className="px-4 py-2 text-sm rounded bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-50">
                  {formPending ? "Menyimpan..." : isEditing ? "Perbarui Artikel" : "Publish Artikel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Detail Modal */}
      {viewingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setViewingPost(null)}>
          <div className="w-full max-w-5xl max-h-[95vh] overflow-y-auto rounded-2xl bg-white p-0 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white/80 px-6 py-4 backdrop-blur-md">
              <h2 className="text-xl font-bold text-gray-900 line-clamp-1 pr-8">{viewingPost.title}</h2>
              <button onClick={() => setViewingPost(null)} className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-900 flex-shrink-0"><X size={20} /></button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Content Column */}
                <div className="lg:col-span-2 space-y-6">
                  {viewingPost.featured_image_url && (
                    <img src={viewingPost.featured_image_url} alt={viewingPost.title} className="w-full aspect-[2/1] object-cover rounded-xl shadow-sm border border-gray-100" />
                  )}
                  
                  <div className="card border border-gray-200 bg-white p-5 sm:p-7 rounded-xl shadow-sm">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="h-8 w-1.5 bg-brand-500 rounded-full"></div>
                      <h3 className="font-bold text-xl text-gray-900">Konten Artikel</h3>
                    </div>
                    <div className="prose prose-sm sm:prose max-w-none text-gray-900 font-outfit" dangerouslySetInnerHTML={{ __html: viewingPost.content || "<p class='text-gray-400 italic'>Tidak ada konten</p>" }} />
                  </div>
                </div>
                
                {/* Right Sidebar Column */}
                <div className="space-y-5">
                  <div className="card border border-gray-200 bg-gray-50/80 p-5 rounded-xl shadow-sm">
                    <h3 className="font-bold text-gray-900 mb-4 text-xs uppercase tracking-wider flex items-center gap-2"><CalendarDays size={16} className="text-gray-400"/> Informasi Publikasi</h3>
                    <div className="space-y-4 text-sm">
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Status</p>
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_LABELS[viewingPost.status].color}`}>{STATUS_LABELS[viewingPost.status].label}</span>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Penulis</p>
                        <p className="font-medium text-gray-900">{viewingPost.author_name}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Dibuat Pada</p>
                        <p className="font-medium text-gray-900">{new Date(viewingPost.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      </div>
                    </div>
                  </div>

                  <div className="card border border-gray-200 bg-white p-5 rounded-xl shadow-sm">
                    <h3 className="font-bold text-gray-900 mb-4 text-xs uppercase tracking-wider">Kategori & Tags</h3>
                    <div className="mb-4">
                      <p className="text-gray-500 text-xs mb-2">Kategori</p>
                      <div className="flex flex-wrap gap-1.5">
                        {viewingPost.categories && viewingPost.categories.length > 0 ? (
                          viewingPost.categories.map(c => <span key={c.id} className="bg-brand-50 border border-brand-100 px-2.5 py-1 rounded-md text-brand-700 text-xs font-medium">{c.name}</span>)
                        ) : <span className="text-gray-400 text-xs italic">Uncategorized</span>}
                      </div>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-2">Tags</p>
                      <div className="flex flex-wrap gap-1.5">
                        {viewingPost.tags && viewingPost.tags.length > 0 ? (
                          viewingPost.tags.map(t => <span key={t.id} className="text-xs text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full border border-gray-200">#{t.name}</span>)
                        ) : <span className="text-gray-400 text-xs italic">Tidak ada tag</span>}
                      </div>
                    </div>
                  </div>

                  <div className="card border border-gray-200 bg-white p-5 rounded-xl shadow-sm">
                    <h3 className="font-bold text-gray-900 mb-4 text-xs uppercase tracking-wider">SEO & Meta</h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Slug URL</p>
                        <p className="text-[11px] text-gray-700 font-mono bg-gray-50 p-2 rounded border border-gray-100 break-all">/{viewingPost.slug}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Meta Title</p>
                        <p className="text-xs text-gray-900 font-medium">{viewingPost.seo_title || <span className="italic text-gray-400">Sesuai Judul</span>}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Meta Description</p>
                        <p className="text-xs text-gray-600 line-clamp-3">{viewingPost.seo_description || <span className="italic text-gray-400">Tidak ada deskripsi SEO</span>}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Ringkasan (Excerpt)</p>
                        <p className="text-xs text-gray-600 italic border-l-2 border-brand-300 pl-2.5 py-0.5">{viewingPost.excerpt || <span className="text-gray-400">Tidak ada excerpt</span>}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
