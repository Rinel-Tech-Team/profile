"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, ArrowLeft, Loader2, Printer } from "lucide-react";

interface PrintButtonClientProps {
  title?: string;
  documentTitle?: string;
}

export function PrintButtonClient({ title, documentTitle }: PrintButtonClientProps) {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleBack = () => {
    try {
      if (window.opener) {
        window.close();
      } else if (window.history.length > 1) {
        router.back();
      } else {
        router.push("/admin/customers");
      }
    } catch {
      router.push("/admin/customers");
    }
  };

  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    const filename = `${documentTitle || "Dokumen-PRD"}.pdf`;

    try {
      const targetElement = document.getElementById("printable-document-sheet");
      if (!targetElement) {
        if (documentTitle) document.title = documentTitle;
        window.print();
        setIsGenerating(false);
        return;
      }

      // 1. Create a isolated iframe container
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "100%";
      iframe.style.bottom = "100%";
      iframe.style.width = "800px";
      iframe.style.height = "1130px";
      iframe.style.border = "none";
      iframe.style.visibility = "hidden";
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (!iframeDoc) throw new Error("Tidak dapat mengakses dokumen iframe");

      // 2. Clone HTML and sanitize inline styles
      let cleanHtml = targetElement.outerHTML;
      cleanHtml = cleanHtml
        .replace(/lab\([^)]+\)/gi, "rgb(15, 23, 42)")
        .replace(/oklch\([^)]+\)/gi, "rgb(15, 23, 42)");

      iframeDoc.open();
      iframeDoc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>${filename}</title>
            <style>
              * {
                box-sizing: border-box;
                font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif !important;
              }
              body {
                margin: 0;
                padding: 10px;
                background: #ffffff;
                color: #0f172a;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              #printable-document-sheet {
                width: 100% !important;
                max-width: 800px !important;
                margin: 0 auto !important;
                box-shadow: none !important;
                border: none !important;
                padding: 10px !important;
                background: #ffffff !important;
              }
            </style>
          </head>
          <body>
            ${cleanHtml}
          </body>
        </html>
      `);
      iframeDoc.close();

      // Wait for iframe rendering
      await new Promise((resolve) => setTimeout(resolve, 200));

      // 3. Execute html2pdf on iframe body with letterRendering disabled to preserve font typography
      const html2pdfModule = await import("html2pdf.js");
      const html2pdf = html2pdfModule.default || html2pdfModule;

      const opt = {
        margin: [4, 4, 4, 4],
        filename: filename,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          letterRendering: false, // Prevents letter 'I' kerning distortion
          windowWidth: 800,
        },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["avoid-all", "css", "legacy"] },
      };

      await html2pdf().set(opt as any).from(iframeDoc.body).save();

      // Remove iframe
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    } catch (err) {
      console.error("PDF generation notice, using print fallback:", err);
      if (documentTitle) document.title = documentTitle;
      window.print();
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBrowserPrint = () => {
    if (documentTitle) document.title = documentTitle;
    window.print();
  };

  return (
    <div className="print:hidden fixed top-4 right-4 z-[9999] flex items-center gap-2.5 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-slate-300 shadow-2xl">
      <button
        type="button"
        onClick={handleBack}
        className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
      >
        <ArrowLeft size={15} />
        <span>Kembali</span>
      </button>

      <button
        type="button"
        disabled={isGenerating}
        onClick={handleDownloadPdf}
        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
      >
        {isGenerating ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Mengunduh PDF...</span>
          </>
        ) : (
          <>
            <Download size={16} />
            <span>Download PDF Otomatis</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleBrowserPrint}
        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer border border-slate-200"
        title="Print manual via browser"
      >
        <Printer size={16} />
      </button>
    </div>
  );
}
