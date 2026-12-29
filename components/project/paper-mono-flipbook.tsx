"use client";

import React, { useRef, useState, useCallback } from "react";
import type { ProjectImage } from "@/types/api";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Sparkles,
  Hand,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useBookGestures } from "./useBookGestures";
import { usePaperMonoScene } from "./use-paper-mono-scene";

interface PaperMonoFlipbookProps {
  images: ProjectImage[];
  projectTitle: string;
}

export function PaperMonoFlipbook({ images, projectTitle }: PaperMonoFlipbookProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Pages: 0 = Poster Blueprint '8', 1..N = Project Photos
  const totalPages = Math.max(images.length + 1, 2);

  const handleNext = useCallback(() => {
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : prev));
  }, [totalPages]);

  const handlePrev = useCallback(() => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const { zoomLevel, zoomRef, panRef, updateZoom, gestureHandlers } = useBookGestures({
    onNext: handleNext,
    onPrev: handlePrev,
  });

  const { isMobileView } = usePaperMonoScene({
    mountRef,
    images,
    projectTitle,
    totalPages,
    currentPage,
    zoomRef,
    panRef,
    updateZoom,
  });

  return (
    <div
      className={`relative w-full rounded-2xl border-2 border-black dark:border-white/20 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] transition-all duration-300 overflow-hidden ${
        isFullscreen
          ? "fixed inset-2 sm:inset-4 z-50 overflow-hidden flex flex-col justify-between"
          : "min-h-[560px] sm:min-h-[620px]"
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-20 dark:opacity-10"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(59, 130, 246, 0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 130, 246, 0.2) 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />

      {/* Top Header Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b-2 border-black dark:border-white/20 pb-3 sm:pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white border-2 border-black dark:border-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-mono text-sm sm:text-base font-bold tracking-tight flex items-center gap-2 text-gray-900 dark:text-white">
              paper.design // mono
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-mono text-[10px] border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                {isMobileView ? "1 Halaman (Single Page)" : "2 Halaman (Spread)"}
              </span>
            </h3>
            <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 font-mono">
              {currentPage === 0
                ? "Cover Blueprint '8' • Drag mouse / geser jari untuk buka lembar"
                : `Lembar 0${currentPage} / 0${totalPages - 1} • ${images.length} Media Terlampir`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-[11px] font-mono border border-gray-200 dark:border-gray-700">
            <Hand className="h-3 w-3 animate-pulse text-blue-500" />
            <span>Mouse Drag & Touch Pinch/Swipe</span>
          </div>

          <div className="flex items-center rounded-md bg-white dark:bg-gray-800 border-2 border-black dark:border-white/30 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
            <button
              onClick={() => updateZoom((z) => z - 0.2)}
              disabled={zoomLevel <= 0.6}
              className="flex items-center justify-center h-8 w-8 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 transition"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => updateZoom(1)}
              className="px-1.5 h-8 text-[11px] font-mono font-bold border-x border-black/20 dark:border-white/20 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title="Reset Zoom"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              onClick={() => updateZoom((z) => z + 0.2)}
              disabled={zoomLevel >= 2.5}
              className="flex items-center justify-center h-8 w-8 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 transition"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex items-center justify-center h-8 w-8 rounded-md bg-white dark:bg-gray-800 border-2 border-black dark:border-white/30 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:opacity-80 transition"
            title="Toggle Layar Penuh"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 3D Canvas Mount with Mouse Drag & Touch Handlers */}
      <div
        ref={mountRef}
        {...gestureHandlers}
        className="relative z-10 w-full flex-1 min-h-[380px] sm:min-h-[460px] cursor-grab active:cursor-grabbing select-none touch-none"
      />

      <div className="relative z-10 flex items-center justify-center gap-1.5 py-1 text-[11px] text-blue-600 dark:text-blue-400 font-mono">
        <Hand className="h-3.5 w-3.5 animate-bounce" />
        <span>
          {zoomLevel > 1
            ? "Mode Zoom Aktif: Geser (Drag / Touch) untuk melihat sisi kiri/kanan/atas/bawah"
            : "Geser (Mouse Drag / Swipe) untuk balik lembar • Scroll / Pinch untuk Zoom"}
        </span>
      </div>

      {/* Bottom Controls */}
      <div className="relative z-10 mt-2 sm:mt-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-black dark:border-white/20 pt-3">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            disabled={currentPage === 0}
            className="inline-flex items-center h-8 sm:h-9 px-3 sm:px-4 gap-1.5 rounded-md bg-white dark:bg-gray-800 font-mono text-xs border-2 border-black dark:border-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] disabled:opacity-30 disabled:shadow-none transition"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          <button
            onClick={handleNext}
            disabled={currentPage >= totalPages - 1}
            className="inline-flex items-center h-8 sm:h-9 px-3 sm:px-4 gap-1.5 rounded-md font-mono text-xs bg-black text-white dark:bg-white dark:text-black font-bold border-2 border-black dark:border-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] disabled:opacity-30 disabled:shadow-none transition"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentPage(idx)}
              className={`h-2 rounded-none border border-black dark:border-white transition-all duration-200 ${
                currentPage === idx
                  ? "w-6 bg-blue-600 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                  : "w-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-400"
              }`}
              title={idx === 0 ? "Cover" : `Specimen ${idx}`}
            />
          ))}
        </div>

        <span className="font-mono text-xs text-gray-500 dark:text-gray-400 font-semibold">
          {currentPage === 0 ? "COVER" : `0${currentPage}/0${totalPages - 1}`}
        </span>
      </div>
    </div>
  );
}
