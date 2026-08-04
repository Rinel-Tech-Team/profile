"use client";

import { useState, useTransition, useMemo } from "react";
import { Plus, Search, Edit2, Trash2, X, Building, Globe, FolderKanban, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useClientsStore } from "@/stores/clients-store";
import type { ClientWithRelations, ClientIndustry } from "@/core/types/clients";
import { createClientAction, updateClientAction, deleteClientAction } from "@/core/actions/clients";
import Swal from "sweetalert2";

type ClientsClientProps = {
  initialClients: ClientWithRelations[];
  industries: ClientIndustry[];
};

export default function ClientsClient({ initialClients, industries }: ClientsClientProps) {
  const { searchTerm, setSearchTerm, isModalOpen, setIsModalOpen } = useClientsStore();
  const [editingClient, setEditingClient] = useState<ClientWithRelations | null>(null);
  const [isPending, startTransition] = useTransition();
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const filteredClients = useMemo(() => {
    return initialClients.filter((client) =>
      client.company_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [initialClients, searchTerm]);

  const handleOpenModal = (client?: ClientWithRelations) => {
    if (client) {
      setEditingClient(client);
      setLogoPreview(client.logo_url);
    } else {
      setEditingClient(null);
      setLogoPreview(null);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setEditingClient(null);
      setLogoPreview(null);
    }, 200);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setLogoPreview(url);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (editingClient) formData.append("id", editingClient.id);
    if (editingClient?.logo_url) formData.append("existing_logo", editingClient.logo_url);

    startTransition(async () => {
      const action = editingClient ? updateClientAction : createClientAction;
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
      title: "Hapus Client?",
      text: `Anda yakin ingin menghapus client "${name}"?`,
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
          const res = await deleteClientAction(id);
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Clients</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola data klien (Mini CRM) Anda.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
        >
          <Plus size={16} />
          Tambah Client
        </button>
      </div>

      <div className="card border border-gray-200 p-0 overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gray-50/50 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari client..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 outline-none transition-all focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-5 py-4 font-medium">Client Info</th>
                <th className="px-5 py-4 font-medium">Industry</th>
                <th className="px-5 py-4 font-medium">Project Count</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded border border-gray-200 bg-white overflow-hidden p-1">
                        {client.logo_url ? (
                          <img src={client.logo_url} alt={client.company_name} className="h-full w-full object-contain" />
                        ) : (
                          <Building size={20} className="text-gray-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{client.company_name}</p>
                        {client.website && (
                          <a href={client.website.startsWith('http') ? client.website : `https://${client.website}`} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-500 hover:underline flex items-center gap-1 mt-0.5">
                            <Globe size={12} /> {client.website.replace(/^https?:\/\//, '')}
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {client.industry ? (
                      <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 border border-blue-100">
                        {client.industry.name}
                      </span>
                    ) : (
                      <span className="text-gray-400 italic">None</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 font-medium text-gray-900">
                      <FolderKanban size={14} className="text-gray-400" />
                      {client.project_count}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {client.is_public ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 border border-green-200">
                        <Eye size={12} /> Public
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 border border-gray-200">
                        <EyeOff size={12} /> Hidden
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(client)}
                        className="rounded-lg p-2 text-brand-600 hover:bg-brand-50 transition-colors"
                        title="Edit Client"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(client.id, client.company_name)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition-colors"
                        title="Hapus Client"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredClients.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500">
                    Tidak ada client yang ditemukan.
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
                {editingClient ? "Edit Client" : "Tambah Client Baru"}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-900 transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Company Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="company_name"
                  defaultValue={editingClient?.company_name || ""}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="Nama Perusahaan / Personal"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Industri</label>
                <select
                  name="industry_id"
                  defaultValue={editingClient?.industry_id || ""}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                >
                  <option value="">-- Pilih Industri --</option>
                  {industries.map(ind => (
                    <option key={ind.id} value={ind.id}>{ind.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Website URL (Opsional)</label>
                <input
                  type="url"
                  name="website"
                  defaultValue={editingClient?.website || ""}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">Logo Client</label>
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 flex-shrink-0 rounded border border-gray-200 bg-gray-50 flex items-center justify-center p-1 overflow-hidden">
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo preview" className="h-full w-full object-contain" />
                    ) : (
                      <Building size={24} className="text-gray-300" />
                    )}
                  </div>
                  <input
                    type="file"
                    name="logo"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-full file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="is_public"
                  name="is_public"
                  value="true"
                  defaultChecked={editingClient ? editingClient.is_public : true}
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
                  {isPending ? "Menyimpan..." : "Simpan Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
