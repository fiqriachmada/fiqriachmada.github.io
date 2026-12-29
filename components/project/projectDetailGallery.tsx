"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import { LayoutGrid, BookOpen, Sparkles, Image as ImageIcon } from "lucide-react";
import type { ProjectApiItem } from "@/types/api";
import { ProjectDetailBook3D } from "./project-detail-book-3d";
import { PaperMonoFlipbook } from "./paper-mono-flipbook";

export type GalleryViewMode = "grid" | "mono" | "book";

interface ProjectDetailGalleryProps {
  project: ProjectApiItem;
  galleryMode: GalleryViewMode;
  fallbackImage: string;
  onModeChange: (mode: GalleryViewMode) => void;
}

export function ProjectDetailGallery({
  project,
  galleryMode,
  fallbackImage,
  onModeChange,
}: ProjectDetailGalleryProps) {
  const images = project.projectImages;
  if (!images || images.length === 0) return null;

  return (
    <section className="pt-6 border-t border-gray-200 dark:border-gray-800 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-blue-500" />
            <span>Galeri & Dokumentasi Karya</span>
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Pilih gaya tampilan galeri dokumentasi di bawah ini
          </p>
        </div>

        <div className="flex flex-wrap items-center rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-950/60 p-1 backdrop-blur-xs self-start sm:self-auto shadow-xs gap-1">
          <button
            onClick={() => onModeChange("grid")}
            className={clsx(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200",
              galleryMode === "grid"
                ? "bg-black text-white dark:bg-white dark:text-black shadow-xs"
                : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
            )}>
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grid Gallery</span>
          </button>

          <button
            onClick={() => onModeChange("mono")}
            className={clsx(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200",
              galleryMode === "mono"
                ? "bg-amber-500 text-black shadow-xs font-bold"
                : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
            )}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>Paper Mono 3D</span>
          </button>

          <button
            onClick={() => onModeChange("book")}
            className={clsx(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200",
              galleryMode === "book"
                ? "bg-indigo-600 text-white shadow-xs font-bold"
                : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
            )}>
            <BookOpen className="w-3.5 h-3.5" />
            <span>Memory Book 3D</span>
          </button>
        </div>
      </div>

      {galleryMode === "mono" ? (
        <PaperMonoFlipbook images={images} projectTitle={project.title} />
      ) : galleryMode === "book" ? (
        <ProjectDetailBook3D project={project} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((img, idx) => (
            <Link
              key={img.id || idx}
              href={img.imageUrl}
              target="_blank"
              rel="noreferrer"
              className={clsx(
                "group relative flex flex-col gap-2 rounded-xl border p-2 overflow-hidden shadow-sm hover:shadow-md transition-all block",
                img.isBanner
                  ? "border-amber-500/60 bg-amber-500/5 ring-1 ring-amber-500/20"
                  : "border-gray-200 dark:border-gray-800 bg-white/40 dark:bg-gray-950/40"
              )}>
              <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-800">
                <Image
                  src={img.imageUrl || fallbackImage}
                  alt={`${project.title} screenshot ${idx + 1}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  unoptimized
                />
                {img.isBanner && (
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500 text-black font-bold text-[10px] shadow-sm">
                      ★ Banner Utama
                    </span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
