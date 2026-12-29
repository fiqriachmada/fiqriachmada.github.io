"use client";

import React from "react";
import Link from "next/link";
import { Search, X, ChevronDown, Menu } from "lucide-react";
import type { SettingsNavItem } from "./settingsNavConfig";

interface SettingsMobileMenuProps {
  currentItem: SettingsNavItem;
  filteredItems: SettingsNavItem[];
  mobileMenuOpen: boolean;
  query: string;
  isItemActive: (href: string) => boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onQueryChange: (value: string) => void;
  onSearchKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export function SettingsMobileMenu({
  currentItem,
  filteredItems,
  mobileMenuOpen,
  query,
  isItemActive,
  onToggleOpen,
  onClose,
  onQueryChange,
  onSearchKeyDown,
}: SettingsMobileMenuProps) {
  const CurrentIcon = currentItem.icon;

  return (
    <div className="block md:hidden mb-4">
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3 shadow-sm">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onToggleOpen}
            className="flex items-center gap-2.5 text-left font-bold text-sm text-gray-900 dark:text-gray-100 cursor-pointer"
          >
            <CurrentIcon className="w-4 h-4 text-blue-500" />
            <div className="flex flex-col">
              <span className="text-[11px] text-gray-500 dark:text-gray-400 font-normal">
                Menu Pengaturan
              </span>
              <span>{currentItem.label}</span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-gray-400 transition-transform ml-1 ${
                mobileMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onToggleOpen}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl border border-gray-200 dark:border-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
          >
            <Menu className="w-3.5 h-3.5" />
            <span>{mobileMenuOpen ? "Tutup" : "Pilih Menu"}</span>
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                onKeyDown={onSearchKeyDown}
                placeholder="Cari pengaturan..."
                className="w-full h-8 pl-8 pr-7 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-1">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = isItemActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        isActive
                          ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-bold"
                          : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 font-medium"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="flex flex-col">
                        <span>{item.label}</span>
                        <span
                          className={`text-[11px] font-normal ${
                            isActive
                              ? "text-gray-300 dark:text-gray-600"
                              : "text-gray-500 dark:text-gray-400"
                          }`}
                        >
                          {item.description}
                        </span>
                      </div>
                    </Link>
                  );
                })
              ) : (
                <p className="px-3 py-2 text-xs text-gray-500">
                  Menu tidak ditemukan.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
