import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectRequirementById } from "@/core/actions/services";
import { PrintButtonClient } from "@/components/admin/customers/print-button-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const req = await getProjectRequirementById(resolvedParams.id);
  const customerName = req?.customer?.name || "Customer";
  return {
    title: `PRD - ${customerName}`,
    description: `Dokumen PRD Spesifikasi Requirement Proyek - ${customerName}`,
  };
}

export default async function PrintRequirementPage({ params }: PageProps) {
  const resolvedParams = await params;
  const req = await getProjectRequirementById(resolvedParams.id);

  if (!req) {
    notFound();
  }

  const customerName = req.customer?.name || "Customer";
  const pdfTitle = `PRD - ${customerName}`;

  const documentDate = new Date(req.created_at).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Process timeline milestones into a numbered list
  const milestoneItems = req.timeline_milestones
    ? req.timeline_milestones.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0)
    : ["Phase 1: Analysis & Design (1 Minggu)", "Phase 2: Core Engineering (3 Minggu)", "Phase 3: UAT & Production Launch (1 Minggu)"];

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8 font-sans text-slate-900 selection:bg-blue-600 selection:text-white print:p-0 print:m-0 print:bg-white">
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden !important;
          }
          header, nav, aside, [class*="sidebar"], [class*="header"] {
            display: none !important;
          }
          #printable-document-sheet, #printable-document-sheet * {
            visibility: visible !important;
          }
          #printable-document-sheet {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 10mm !important;
            border: none !important;
            box-shadow: none !important;
            background: white !important;
          }
          @page {
            size: A4 portrait;
            margin: 0mm;
          }
        }
      ` }} />

      <PrintButtonClient title={req.title} documentTitle={pdfTitle} />

      {/* A4 Printable Sheet Container */}
      <div id="printable-document-sheet" className="max-w-[800px] mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-200 print:shadow-none print:border-none print:p-2 print:max-w-none print:w-full space-y-4">
        
        {/* ─── OFFICIAL HEADER LOGO & BRAND ─── */}
        <div className="flex items-center justify-between border-b-2 border-blue-600 pb-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-2.png"
              alt="Rinel Tech Nusantara Logo"
              className="w-12 h-12 object-cover rounded-xl border border-slate-200"
            />
            <div>
              <div className="flex items-center text-lg font-black tracking-tight font-sans">
                <span className="text-blue-700">RINEL TECH</span>
                <span className="text-lime-600 ml-1.5">NUSANTARA</span>
              </div>
              <p className="text-[10px] font-bold text-slate-600 tracking-wide uppercase">
                Software Engineering & Enterprise Digital Solutions
              </p>
              <p className="text-[9px] text-slate-400 font-medium">
                Website: www.rineltech.com | Email: info@rineltech.com
              </p>
            </div>
          </div>

          <div className="text-right text-xs">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-black text-[9px] uppercase border border-blue-200">
              Validated PRD Doc
            </span>
            <p className="text-[10px] font-extrabold text-slate-700 mt-1">
              No: PRD/RNT/{new Date().getFullYear()}/{req.id.slice(0, 6).toUpperCase()}
            </p>
          </div>
        </div>

        {/* ─── DOCUMENT TITLE & METADATA ─── */}
        <div className="text-center space-y-0.5 py-1.5 bg-slate-50 rounded-xl border border-slate-200/80">
          <h1 className="text-base font-black text-slate-900 tracking-wider uppercase">
            PROJECT REQUIREMENT SPECIFICATION (PRD)
          </h1>
          <p className="text-xs font-bold text-blue-600">{req.title}</p>
        </div>

        {/* ─── CLIENT & METADATA GRID ─── */}
        <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50/50 p-3 rounded-xl border border-slate-200">
          <div className="space-y-0.5">
            <span className="text-[9px] font-extrabold uppercase text-slate-400">Pihak Klien / Customer:</span>
            <p className="font-extrabold text-slate-900 text-xs">{req.customer?.name || "Customer Representative"}</p>
            <p className="text-slate-600 font-semibold text-[11px]">{req.customer?.company_name || "Personal Client"}</p>
            <p className="text-slate-500 font-mono text-[10px]">
              WA: {req.customer?.whatsapp || "-"} | Email: {req.customer?.email}
            </p>
          </div>

          <div className="space-y-0.5 text-right">
            <span className="text-[9px] font-extrabold uppercase text-slate-400">Tanggal Penerbitan:</span>
            <p className="font-bold text-slate-900 text-xs">{documentDate}</p>
            <span className="text-[9px] font-extrabold uppercase text-slate-400 block mt-1">Status Dokumen:</span>
            <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase">
              {req.status === "completed" ? "APPROVED & COMPLETED" : "DRAFT SPECIFICATION"}
            </span>
          </div>
        </div>

        {/* ─── BODY SECTIONS ─── */}
        <div className="space-y-3 text-xs leading-relaxed text-slate-800">
          
          {/* Section 1: Objective & Scope */}
          <div className="space-y-1">
            <h3 className="font-black text-xs text-blue-700 uppercase tracking-wider border-b border-slate-200 pb-0.5">
              1. Tujuan & Ruang Lingkup Pekerjaan (Objective & Scope)
            </h3>
            <p className="whitespace-pre-wrap pl-2 border-l-2 border-blue-500 bg-slate-50/40 p-2 rounded text-[11px]">
              {req.objective_scope || "Pengembangan sistem informasi terintegrasi sesuai kebutuhan operasional bisnis."}
            </p>
          </div>

          {/* Section 2: Functional Requirements */}
          <div className="space-y-1">
            <h3 className="font-black text-xs text-blue-700 uppercase tracking-wider border-b border-slate-200 pb-0.5">
              2. Spesifikasi Fitur Fungsional (Functional Requirements)
            </h3>
            <div className="whitespace-pre-wrap font-mono text-[10px] bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              {req.functional_requirements || "Rincian fitur fungsional disesuaikan dengan arsitektur sistem."}
            </div>
          </div>

          {/* Section 3: Technical Stack & Deliverables */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <h3 className="font-black text-xs text-blue-700 uppercase tracking-wider border-b border-slate-200 pb-0.5">
                3. Arsitektur & Teknologi Stack
              </h3>
              <p className="whitespace-pre-wrap bg-slate-50/40 p-2 rounded border border-slate-200/60 font-mono text-[10px]">
                {req.technical_stack || "Next.js, TypeScript, PostgreSQL, Cloud Storage"}
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="font-black text-xs text-blue-700 uppercase tracking-wider border-b border-slate-200 pb-0.5">
                4. Hasil Serah Terima (Deliverables)
              </h3>
              <p className="whitespace-pre-wrap bg-slate-50/40 p-2 rounded border border-slate-200/60 text-[10px]">
                {req.deliverables || "Source code repository, dokumentasi sistem, dan server deployment."}
              </p>
            </div>
          </div>

          {/* Section 5 & 6: Timeline & Cost */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <span className="font-bold text-slate-500 uppercase text-[9px] block">Estimasi Timeline & Milestones:</span>
              <ol className="list-decimal list-inside space-y-1 bg-slate-50 p-2 rounded border border-slate-200/80 font-medium text-[10px] text-slate-800">
                {milestoneItems.map((item, idx) => (
                  <li key={idx} className="leading-snug">
                    {item.replace(/^\d+[\.\)]\s*/, "")}
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-1 text-right flex flex-col justify-between">
              <div>
                <span className="font-bold text-slate-500 uppercase text-[9px] block">Estimasi Total Biaya (Cost):</span>
                <p className="font-black text-blue-700 text-xs bg-blue-50 p-2 rounded border border-blue-200 mt-1">
                  {req.estimated_cost || "Rp 15.000.000"}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* ─── SIGNATURE & VALIDATION FOOTER ─── */}
        <div className="pt-3 border-t border-slate-200 space-y-3">
          <div className="grid grid-cols-2 gap-6 text-center text-xs">
            <div className="flex flex-col justify-between h-24">
              <p className="font-bold text-slate-600 text-[11px]">Pihak Pertama (Penyedia Jasa)</p>
              <div className="border-b-2 border-slate-400 w-44 mx-auto my-2" />
              <div>
                <p className="font-black text-slate-900 text-xs">Rinel Tech Nusantara</p>
                <p className="text-[9px] text-slate-500">Lead Technical Architect</p>
              </div>
            </div>

            <div className="flex flex-col justify-between h-24">
              <p className="font-bold text-slate-600 text-[11px]">Pihak Kedua (Klien / Customer)</p>
              <div className="border-b-2 border-slate-400 w-44 mx-auto my-2" />
              <div>
                <p className="font-black text-slate-900 text-xs">{req.customer?.name || "Customer Representative"}</p>
                <p className="text-[9px] text-slate-500">{req.customer?.company_name || "Authorized Representative"}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-100 p-2 rounded-xl text-center text-[9px] text-slate-500 font-semibold border border-slate-200">
            Dokumen ini di-generate dan divalidasi secara resmi oleh sistem <strong>Rinel Tech Nusantara</strong>. Seluruh hak cipta dan kepemilikan spesifikasi terproteksi.
          </div>
        </div>

      </div>
    </div>
  );
}
