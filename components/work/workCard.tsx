"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import clsx from "clsx";
import Loading from "@/app/loading";
import { useQuery } from "@tanstack/react-query";
import { fetchWorkData } from "@/lib/workApi";
import { Building2, Calendar, LayoutGrid, Route } from "lucide-react";
import { useWorkViewStore } from "@/store/work-store";
import { WorkDetailPreview } from "./workDetailPreview";
import { WorkRoadTimeline } from "./workRoadTimeline";

const FALLBACK_LOGO =
  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/2048px-No_image_available.svg.png";

function WorkCard() {
  const router = useRouter();
  const {
    selectedWorkId: selectedId,
    setSelectedWorkId: setSelectedId,
    viewMode,
    setViewMode,
  } = useWorkViewStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["client-works"],
    queryFn: () => fetchWorkData({ limit: 50 }),
  });

  const works = data?.data || [];

  const handleOnClick = (id: string) => {
    router.push(`/work/${id}`);
  };

  if (isLoading || !hydrated) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="p-8 text-center rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400">
        <p className="font-semibold">Failed to load work experience</p>
        <p className="text-xs mt-1 text-gray-500 dark:text-gray-400">
          {error?.message || "CMS API connection error"}
        </p>
      </div>
    );
  }

  const selectedWork = selectedId ? works.find((w) => w.id === selectedId) : null;

  return (
    <div className="space-y-6">
      {/* Header & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Work Experience
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Professional career roadmap, engineering milestones, and leadership journey.
          </p>
        </div>

        {!selectedWork && (
          <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/60 p-1 shadow-sm self-start sm:self-auto">
            <button
              onClick={() => setViewMode("card")}
              className={clsx(
                "flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200",
                viewMode === "card"
                  ? "bg-black text-white dark:bg-white dark:text-black shadow-sm"
                  : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
              )}>
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Card View</span>
            </button>

            <button
              onClick={() => setViewMode("timeline")}
              className={clsx(
                "flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200",
                viewMode === "timeline"
                  ? "bg-black text-white dark:bg-white dark:text-black shadow-sm"
                  : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
              )}>
              <Route className="w-3.5 h-3.5" />
              <span>Road Timeline</span>
            </button>
          </div>
        )}
      </div>

      {selectedWork ? (
        <WorkDetailPreview
          work={selectedWork}
          fallbackLogo={FALLBACK_LOGO}
          onBack={() => setSelectedId(null)}
        />
      ) : viewMode === "timeline" ? (
        <WorkRoadTimeline
          works={works}
          fallbackLogo={FALLBACK_LOGO}
          onSelect={handleOnClick}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {works.map((workItem) => (
            <div
              key={workItem.id}
              onClick={() => handleOnClick(workItem.id)}
              className={clsx(
                "group cursor-pointer rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/40 backdrop-blur-sm p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center gap-4"
              )}>
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center rounded-xl bg-white dark:bg-gray-800 p-2 border border-gray-100 dark:border-gray-700 shadow-xs">
                <Image
                  className="w-full h-full object-contain rounded-lg"
                  src={workItem.imageUrl || FALLBACK_LOGO}
                  alt={workItem.name}
                  width={80}
                  height={80}
                  unoptimized
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 font-semibold mb-0.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span className="truncate">{workItem.name}</span>
                </div>

                <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {workItem.position || workItem.description}
                </h3>

                {workItem.position && workItem.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {workItem.description}
                  </p>
                )}

                <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mt-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    {dayjs(workItem.startDate).format("MMM YYYY")} –{" "}
                    {workItem.endDate ? dayjs(workItem.endDate).format("MMM YYYY") : "Present"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default WorkCard;
