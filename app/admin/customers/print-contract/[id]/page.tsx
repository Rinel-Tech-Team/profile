import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectContractById } from "@/core/actions/services";
import { PrintButtonClient } from "@/components/admin/customers/print-button-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const ctr = await getProjectContractById(resolvedParams.id);
  const customerName = ctr?.second_party_name || ctr?.customer?.name || "Customer";
  return {
    title: `Kontrak - ${customerName}`,
    description: `Dokumen Kontrak Kerja Sama - ${customerName}`,
  };
}

export default async function PrintContractPage({ params }: PageProps) {
  const resolvedParams = await params;
  const ctr = await getProjectContractById(resolvedParams.id);

  if (!ctr) {
    notFound();
  }

  const customerName = ctr.second_party_name || ctr.customer?.name || "Customer";
  const pdfTitle = `Kontrak - ${customerName}`;

  const documentDate = new Date(ctr.created_at).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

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

      <PrintButtonClient title={ctr.project_title} documentTitle={pdfTitle} />

      {/* A4 Printable Sheet Container */}
      <div id="printable-document-sheet" className="max-w-[800px] mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-200 print:shadow-none print:border-none print:p-2 print:max-w-none print:w-full space-y-4">
        
        {/* ─── OFFICIAL HEADER LOGO & BRAND ─── */}
        <div className="flex items-center justify-between border-b-2 border-emerald-600 pb-3">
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
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-black text-[9px] uppercase border border-emerald-200">
              Official Work Contract
            </span>
            <p className="text-[10px] font-extrabold text-slate-700 mt-1 font-mono">
              No: {ctr.contract_number}
            </p>
          </div>
        </div>

        {/* ─── CONTRACT TITLE & REFERENCE ─── */}
        <div className="text-center space-y-0.5 py-2 bg-emerald-50/60 rounded-xl border border-emerald-200">
          <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-wider uppercase">
            SURAT PERJANJIAN & KONTRAK KERJA SAMA
          </h1>
          <p className="text-[11px] font-bold text-emerald-800">
            Pengembangan Perangkat Lunak: {ctr.project_title}
          </p>
        </div>

        {/* ─── TWO-PARTY IDENTIFICATION ─── */}
        <div className="space-y-2 text-xs leading-relaxed text-slate-800">
          <p className="font-semibold text-[11px]">
            Pada hari ini, <strong className="text-slate-900">{documentDate}</strong>, bertempat di Indonesia, kami yang bertanda tangan di bawah ini:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px]">
            {/* First Party */}
            <div className="space-y-0.5 border-r border-slate-200 pr-2">
              <span className="text-[9px] font-extrabold uppercase text-blue-700">PIHAK PERTAMA (Penyedia Jasa):</span>
              <p className="font-extrabold text-slate-900">{ctr.first_party_name || "Rinel Tech Nusantara"}</p>
              <p className="text-slate-600 font-medium text-[10px]">Penyedia Layanan Rekayasa Perangkat Lunak & Sistem Informasi Enterprise.</p>
            </div>

            {/* Second Party */}
            <div className="space-y-0.5 pl-2">
              <span className="text-[9px] font-extrabold uppercase text-emerald-700">PIHAK KEDUA (Klien / Mitra):</span>
              <p className="font-extrabold text-slate-900">{ctr.second_party_name || ctr.customer?.company_name || ctr.customer?.name}</p>
              <p className="text-slate-600 font-medium text-[10px]">{ctr.customer?.company_name || "Personal Client"}</p>
              <p className="text-slate-500 font-mono text-[10px]">Email: {ctr.customer?.email}</p>
            </div>
          </div>
        </div>

        {/* ─── CONTRACT ARTICLES ─── */}
        <div className="space-y-3 text-xs leading-relaxed text-slate-800">
          
          {/* Article 1: Scope of Work */}
          <div className="space-y-1">
            <h3 className="font-extrabold text-[11px] text-emerald-800 uppercase tracking-wider border-b border-slate-200 pb-0.5">
              PASAL 1: RUANG LINGKUP PEKERJAAN (SCOPE OF WORK)
            </h3>
            <div className="whitespace-pre-wrap bg-slate-50/50 p-2 rounded-xl border border-slate-200/80 font-mono text-[10px]">
              {ctr.scope_of_work || "Pengembangan sistem aplikasi terintegrasi sesuai dengan dokumen requirement yang disepakati."}
            </div>
          </div>

          {/* Article 2: Contract Value & Payment Terms */}
          <div className="space-y-1">
            <h3 className="font-extrabold text-[11px] text-emerald-800 uppercase tracking-wider border-b border-slate-200 pb-0.5">
              PASAL 2: NILAI KONTRAK & SKEMA PEMBAYARAN
            </h3>
            <div className="bg-emerald-50/40 p-2 rounded-xl border border-emerald-200 space-y-1 text-[10px]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Total Nilai Kontrak:</span>
                <span className="text-xs font-black text-emerald-800">{ctr.contract_value || "Rp 15.000.000"}</span>
              </div>
              <div className="pt-1 border-t border-emerald-200/60 whitespace-pre-wrap text-slate-700">
                {ctr.payment_terms || "1. DP 50% saat penandatanganan kontrak.\n2. Pelunasan 50% setelah UAT dan penyerahan sistem."}
              </div>
            </div>
          </div>

          {/* Article 3 & 4 */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <h3 className="font-extrabold text-[10px] text-emerald-800 uppercase tracking-wider border-b border-slate-200 pb-0.5">
                PASAL 3: HAK KEKAYAAN INTELEKTUAL
              </h3>
              <p className="bg-slate-50/50 p-2 rounded-xl border border-slate-200/80 text-[10px]">
                {ctr.intellectual_property_clause || "Seluruh hak cipta diserahkan kepada Pihak Kedua setelah pelunasan."}
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-[10px] text-emerald-800 uppercase tracking-wider border-b border-slate-200 pb-0.5">
                PASAL 4: GARANSI & PEMELIHARAAN
              </h3>
              <p className="bg-slate-50/50 p-2 rounded-xl border border-slate-200/80 text-[10px]">
                {ctr.warranty_maintenance_clause || "Garansi pemeliharaan sistem gratis selama 30 hari pasca peluncuran."}
              </p>
            </div>
          </div>

        </div>

        {/* ─── SIGNATURE BLOCK ─── */}
        <div className="pt-3 border-t border-slate-200 space-y-3">
          <p className="text-[10px] text-center font-semibold text-slate-700">
            Demikian Surat Perjanjian Kerja Sama ini dibuat dan ditandatangani oleh kedua belah pihak dengan penuh kesadaran dan iktikad baik.
          </p>

          <div className="grid grid-cols-2 gap-6 text-center text-xs">
            <div className="flex flex-col justify-between h-28">
              <p className="font-extrabold text-slate-900 text-[11px]">PIHAK PERTAMA</p>
              <div className="border border-slate-300 rounded p-1 text-[8px] text-slate-400 w-24 mx-auto font-mono my-1">
                Meterai Rp 10.000
              </div>
              <div>
                <p className="font-black text-slate-900 underline text-xs">Rinel Tech Nusantara</p>
                <p className="text-[9px] text-slate-500 font-semibold">Director / Authorized Representative</p>
              </div>
            </div>

            <div className="flex flex-col justify-between h-28">
              <p className="font-extrabold text-slate-900 text-[11px]">PIHAK KEDUA</p>
              <div className="border border-slate-300 rounded p-1 text-[8px] text-slate-400 w-24 mx-auto font-mono my-1">
                Meterai Rp 10.000
              </div>
              <div>
                <p className="font-black text-slate-900 underline text-xs">{ctr.second_party_name || ctr.customer?.name}</p>
                <p className="text-[9px] text-slate-500 font-semibold">{ctr.customer?.company_name || "Authorized Representative"}</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-100 p-2 rounded-xl text-center text-[9px] text-slate-500 font-semibold border border-slate-200">
            Dokumen ini di-generate secara sah oleh sistem <strong>Rinel Tech Nusantara</strong>. Hak Cipta & Keabsahan Terdaftar.
          </div>
        </div>

      </div>
    </div>
  );
}
