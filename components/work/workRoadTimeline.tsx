"use client";

import React from "react";
import Image from "next/image";
import dayjs from "dayjs";
import clsx from "clsx";
import { Calendar, Car, Flag, MapPin } from "lucide-react";
import type { WorkItem } from "@/types/api";

interface WorkRoadTimelineProps {
  works: WorkItem[];
  fallbackLogo: string;
  onSelect: (id: string) => void;
}

export function WorkRoadTimeline({ works, fallbackLogo, onSelect }: WorkRoadTimelineProps) {
  return (
    <div className="relative py-8 px-2 sm:px-4">
      <div className="flex items-center justify-start md:justify-center mb-8 pl-2 sm:pl-0">
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-amber-500/50 bg-zinc-900 text-amber-400 px-4 py-1.5 text-xs font-bold uppercase tracking-wider shadow-md">
          <Car className="w-4 h-4 text-amber-400 animate-bounce" />
          <span>Current Destination • Active Lane</span>
        </div>
      </div>

      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-8 rounded-full bg-zinc-800 dark:bg-zinc-900 border-x-[3px] border-amber-400/80 shadow-inner flex justify-center overflow-hidden">
          <div className="h-full w-0 border-l-2 border-dashed border-white/75" />
        </div>

        <div className="space-y-10 relative z-10">
          {works.map((workItem, idx) => {
            const isEven = idx % 2 === 0;
            const isActive = !workItem.endDate;

            return (
              <div
                key={workItem.id}
                className={clsx(
                  "relative flex flex-col md:flex-row items-start md:items-center",
                  isEven ? "md:flex-row" : "md:flex-row-reverse"
                )}>
                <div
                  className={clsx(
                    "w-full pl-16 md:pl-0 md:w-1/2",
                    isEven ? "md:pr-12" : "md:pl-12"
                  )}>
                  <div
                    onClick={() => onSelect(workItem.id)}
                    className="group cursor-pointer rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/70 backdrop-blur-sm p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-amber-500/60 transition-all duration-300">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center rounded-xl bg-white dark:bg-gray-800 p-2 border border-gray-100 dark:border-gray-700 shadow-xs">
                        <Image
                          className="w-full h-full object-contain rounded-lg"
                          src={workItem.imageUrl || fallbackLogo}
                          alt={workItem.name}
                          width={64}
                          height={64}
                          unoptimized
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border border-amber-500/20">
                            <MapPin className="w-3 h-3" />
                            Stop #{works.length - idx}
                          </span>
                          <span className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                            <Calendar className="w-3 h-3" />
                            {dayjs(workItem.startDate).format("MMM YYYY")} –{" "}
                            {workItem.endDate ? dayjs(workItem.endDate).format("MMM YYYY") : "Present"}
                          </span>
                        </div>

                        <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {workItem.name}
                        </h3>

                        {workItem.position && (
                          <p className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                            {workItem.position}
                          </p>
                        )}

                        {workItem.description && (
                          <p className="text-xs text-gray-600 dark:text-gray-300 mt-1.5 line-clamp-2">
                            {workItem.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelect(workItem.id)}
                  title={`View ${workItem.name}`}
                  className={clsx(
                    "absolute left-6 md:left-1/2 -translate-x-1/2 top-6 md:top-1/2 md:-translate-y-1/2 z-20 flex items-center justify-center rounded-full border-2 transition-transform hover:scale-110 shadow-md",
                    isActive
                      ? "w-10 h-10 bg-amber-400 text-zinc-950 border-white ring-4 ring-amber-400/30"
                      : "w-9 h-9 bg-zinc-900 text-white border-amber-400 hover:bg-amber-400 hover:text-zinc-950"
                  )}>
                  <Car className="w-4 h-4" />
                </button>

                <div className="hidden md:block md:w-1/2" />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-start md:justify-center mt-8 pl-2 sm:pl-0">
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-700 bg-zinc-900 text-zinc-200 px-4 py-1.5 text-xs font-bold uppercase tracking-wider shadow-md">
          <Flag className="w-3.5 h-3.5 text-emerald-400" />
          <span>Career Starting Line • Origin</span>
        </div>
      </div>
    </div>
  );
}
