"use client";

import React from "react";
import { History } from "lucide-react";

export interface UsernameHistoryItem {
  id: string;
  username: string;
  isCurrent: boolean;
  createdAt: string;
}

export interface UsernameState {
  currentUsername: string;
  lastChangedAt: string | null;
  intervalCode: string;
  cooldownDays: number;
  canChange: boolean;
  nextAllowedDate: string | null;
  daysRemaining: number;
  reason: string | null;
  history: UsernameHistoryItem[];
}

export function formatDateTime(iso: string | null) {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function UsernameHistoryCard({ history }: { history: UsernameHistoryItem[] }) {
  if (!history || history.length === 0) return null;

  return (
    <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden p-6 space-y-3">
      <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
        <History className="w-4 h-4 text-blue-500" />
        Riwayat Username
      </h3>
      <div className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
        {history.map((item) => (
          <div
            key={item.id}
            className="py-2.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-gray-900 dark:text-gray-100">
                @{item.username}
              </span>
              {item.isCurrent && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  Aktif
                </span>
              )}
            </div>
            <span className="text-gray-500 dark:text-gray-400">
              {formatDateTime(item.createdAt)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
