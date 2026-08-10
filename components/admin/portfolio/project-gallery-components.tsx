"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X, ImageIcon } from "lucide-react";

interface ImageLightboxModalProps {
  imageUrl: string | null;
  title?: string;
  onClose: () => void;
}

export function ImageLightboxModal({ imageUrl, title, onClose }: ImageLightboxModalProps) {
  if (!imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-8 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative max-w-5xl max-h-[90vh] flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-slate-950/90 border border-slate-800 shadow-2xl p-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-800 transition-colors shadow-lg border border-slate-700"
            title="Tutup Preview"
          >
            <X size={20} />
          </button>
        </div>

        {title && (
          <div className="absolute top-4 left-4 z-10 bg-slate-900/80 px-4 py-1.5 rounded-full text-xs font-semibold text-slate-200 border border-slate-700 shadow-md max-w-[70%] truncate">
            {title}
          </div>
        )}

        <div className="w-full h-full flex items-center justify-center overflow-auto p-4 max-h-[82vh]">
          <img
            src={imageUrl}
            alt={title || "Preview Gambar"}
            className="max-h-[80vh] max-w-full object-contain rounded-lg shadow-2xl transition-transform duration-300"
          />
        </div>
      </div>
    </div>
  );
}

interface ProjectGallerySliderProps {
  images: { id?: string; image_url: string; caption?: string | null }[];
  thumbnailUrl?: string | null;
  projectName?: string;
  onImageClick?: (url: string) => void;
}

export function ProjectGallerySlider({
  images = [],
  thumbnailUrl,
  projectName = "Detail Proyek",
  onImageClick,
}: ProjectGallerySliderProps) {
  // Combine thumbnail (as slide 0 if present) and gallery images
  const allSlides = [
    ...(thumbnailUrl ? [{ image_url: thumbnailUrl, caption: "Thumbnail Utama" }] : []),
    ...images.map((img, i) => ({
      image_url: img.image_url,
      caption: img.caption || `Gambar Gallery ${i + 1}`,
    })),
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  if (allSlides.length === 0) {
    return (
      <div className="flex h-48 w-full items-center justify-center rounded-xl bg-slate-100 border border-dashed border-slate-300 text-slate-400">
        <div className="flex flex-col items-center gap-2">
          <ImageIcon size={32} />
          <span className="text-xs font-medium">Tidak ada gambar gallery.</span>
        </div>
      </div>
    );
  }

  const activeSlide = allSlides[currentIndex];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? allSlides.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === allSlides.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Gallery & Screenshots ({allSlides.length})
        </h4>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
          {currentIndex + 1} / {allSlides.length}
        </span>
      </div>

      {/* Main Slide Viewport */}
      <div className="relative w-full h-[320px] sm:h-[380px] rounded-2xl bg-slate-950 overflow-hidden border border-slate-800 shadow-md group flex items-center justify-center">
        {/* Active Image */}
        <img
          src={activeSlide.image_url}
          alt={activeSlide.caption || `${projectName} Slide ${currentIndex + 1}`}
          className="w-full h-full object-contain p-2 transition-all duration-300 cursor-pointer hover:opacity-95"
          onClick={() => onImageClick?.(activeSlide.image_url)}
        />

        {/* Expand / Lightbox overlay button */}
        <button
          onClick={() => onImageClick?.(activeSlide.image_url)}
          className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-semibold backdrop-blur border border-slate-700 opacity-80 group-hover:opacity-100 transition-opacity shadow-lg"
          title="Klik untuk Fullscreen"
        >
          <Maximize2 size={14} />
          <span>Zoom</span>
        </button>

        {/* Caption Tag */}
        {activeSlide.caption && (
          <div className="absolute bottom-3 left-3 max-w-[80%] bg-slate-900/80 backdrop-blur px-3 py-1 rounded-lg text-xs font-medium text-slate-200 border border-slate-800 truncate">
            {activeSlide.caption}
          </div>
        )}

        {/* Controls: Prev & Next */}
        {allSlides.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/75 text-white hover:bg-brand-600 transition-all border border-slate-700 shadow-lg active:scale-95 z-10"
              aria-label="Previous Slide"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/75 text-white hover:bg-brand-600 transition-all border border-slate-700 shadow-lg active:scale-95 z-10"
              aria-label="Next Slide"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip Selector */}
      {allSlides.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
          {allSlides.map((slide, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`relative h-16 w-20 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all bg-slate-900 ${
                currentIndex === idx
                  ? "border-brand-500 ring-2 ring-brand-500/20 scale-105"
                  : "border-slate-200 opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={slide.image_url}
                alt={`Thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
