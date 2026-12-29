"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import dayjs from "dayjs";
import { Calendar, ExternalLink } from "lucide-react";
import type { WorkItem } from "@/types/api";

interface WorkDetailPreviewProps {
  work: WorkItem;
  fallbackLogo: string;
  onBack: () => void;
}

export function WorkDetailPreview({ work, fallbackLogo, onBack }: WorkDetailPreviewProps) {
  return (
    <div className="bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 lg:p-10 rounded-2xl text-gray-800 dark:text-gray-200 shadow-lg space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Image
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-xl bg-white p-2 border border-gray-200 dark:border-gray-800 shadow-sm"
          src={work.imageUrl || fallbackLogo}
          alt={work.name}
          width={80}
          height={80}
          unoptimized
        />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
              {work.name}
            </h2>
            {!work.endDate && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Current Stop
              </span>
            )}
          </div>
          {work.position && (
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              {work.position}
            </p>
          )}
          {work.description && (
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1">
              {work.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400 pt-1">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {dayjs(work.startDate).format("MMMM YYYY")} —{" "}
              {work.endDate ? dayjs(work.endDate).format("MMMM YYYY") : "Present"}
            </span>
            {work.url && (
              <Link
                href={work.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium">
                <span>Visit Company</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
        <button
          onClick={onBack}
          className="bg-black text-white dark:bg-white dark:text-black font-semibold px-5 py-2.5 rounded-lg text-sm hover:opacity-80 transition shadow-sm">
          ← Back to Work Experience
        </button>
      </div>
    </div>
  );
}
