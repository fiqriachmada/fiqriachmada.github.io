"use client";

import React, { useRef, useState, useCallback } from "react";
import type { ProjectApiItem } from "@/types/api";
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Maximize2,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Hand,
} from "lucide-react";
import { useBookGestures } from "./useBookGestures";
import { useProjectBookScene } from "./use-project-book-scene";

export function ProjectBook3D({ projects = [] }: { projects?: ProjectApiItem[] }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const totalPages = (projects.length || 0) + 1; // +1 for cover
  const activeProject = currentPage > 0 ? projects[currentPage - 1] : null;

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

  useProjectBookScene({
    mountRef,
    projects,
    currentPage,
    zoomRef,
    panRef,
    updateZoom,
  });

  return (
    <div
      className={`relative w-full rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md p-6 shadow-xl transition-all duration-300 ${
        isFullscreen
          ? "fixed inset-4 z-50 overflow-hidden flex flex-col justify-between"
          : "min-h-[550px]"
      }`}>
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base lg:text-lg font-bold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
              Memory Book 3D (Buku Kenangan)
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                Interactive Three.js
              </span>
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {currentPage === 0
                ? "Sampul Buku: Drag mouse / geser jari untuk membuka halaman."
                : `Halaman ${currentPage} dari ${totalPages - 1}: ${
                    activeProject?.title || ""
                  }`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeProject?.image && (
            <a
              href={activeProject.image}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition">
              <span>Buka Gambar</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          <div className="flex items-center rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
            <button
              onClick={() => updateZoom((z) => z - 0.2)}
              disabled={zoomLevel <= 0.6}
              className="flex items-center justify-center h-8 w-8 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 transition"
              title="Zoom Out">
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => updateZoom(1)}
              className="px-2 h-8 text-xs font-mono font-semibold text-gray-700 dark:text-gray-200 border-x border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title="Reset Zoom">
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              onClick={() => updateZoom((z) => z + 0.2)}
              disabled={zoomLevel >= 2.5}
              className="flex items-center justify-center h-8 w-8 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 transition"
              title="Zoom In">
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            title="Toggle Layar Penuh">
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div
        ref={mountRef}
        {...gestureHandlers}
        className="relative w-full flex-1 min-h-[400px] cursor-grab active:cursor-grabbing select-none touch-none"
      />

      <div className="flex items-center justify-center gap-1.5 py-1 text-[11px] text-blue-600 dark:text-blue-400 font-mono">
        <Hand className="h-3.5 w-3.5 animate-bounce" />
        <span>
          {zoomLevel > 1
            ? "Mode Zoom Aktif: Geser (Drag / Touch) untuk melihat sisi kiri/kanan/atas/bawah"
            : "Geser (Mouse Drag / Swipe) untuk balik halaman • Scroll / Pinch untuk Zoom"}
        </span>
      </div>

      {/* Floating Bottom Nav Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 dark:border-gray-800 pt-4">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            disabled={currentPage === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800 transition">
            <ChevronLeft className="h-4 w-4" />
            <span>Sebelumnya</span>
          </button>

          <button
            onClick={handleNext}
            disabled={currentPage >= totalPages - 1}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-black text-white dark:bg-white dark:text-black disabled:opacity-40 hover:opacity-80 transition">
            <span>Selanjutnya</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: Math.min(totalPages, 20) }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentPage(idx)}
              className={`h-2 rounded-full transition-all duration-200 ${
                currentPage === idx
                  ? "w-6 bg-blue-600 dark:bg-blue-400"
                  : "w-2 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400"
              }`}
              title={idx === 0 ? "Cover" : `Page ${idx}`}
            />
          ))}
        </div>

        <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
          {currentPage === 0 ? "Cover" : `${currentPage}/${totalPages - 1}`}
        </span>
      </div>
    </div>
  );
}
