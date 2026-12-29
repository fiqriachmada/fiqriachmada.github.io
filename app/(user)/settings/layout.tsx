"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { Search, X, LogOut } from "lucide-react";
import { SETTINGS_NAV_ITEMS } from "@/components/settings/settingsNavConfig";
import { SettingsMobileMenu } from "@/components/settings/settingsMobileMenu";

export default function UserSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();

  const [query, setQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isItemActive = (href: string) => {
    if (href === "/settings") {
      return pathname === "/settings";
    }
    return pathname.startsWith(href);
  };

  const currentItem =
    SETTINGS_NAV_ITEMS.find((item) => isItemActive(item.href)) ||
    SETTINGS_NAV_ITEMS[0];

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SETTINGS_NAV_ITEMS;
    return SETTINGS_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && filteredItems.length > 0) {
      e.preventDefault();
      router.push(filteredItems[0].href);
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-4">
      <SettingsMobileMenu
        currentItem={currentItem}
        filteredItems={filteredItems}
        mobileMenuOpen={mobileMenuOpen}
        query={query}
        isItemActive={isItemActive}
        onToggleOpen={() => setMobileMenuOpen((prev) => !prev)}
        onClose={() => setMobileMenuOpen(false)}
        onQueryChange={setQuery}
        onSearchKeyDown={handleSearchKeyDown}
      />

      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {/* Desktop Left Sidebar + Autocomplete Search */}
        <aside className="hidden md:flex w-full md:w-60 lg:w-64 shrink-0 md:sticky md:top-10 flex-col justify-between rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-xl">
          <div className="space-y-3.5">
            <div className="border-b border-gray-100 dark:border-gray-800 px-1 pb-3">
              <h2 className="text-base font-bold tracking-tight text-gray-900 dark:text-gray-100">
                Settings
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Kelola profil & keamanan akun
              </p>
            </div>

            {/* Autocomplete Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Cari menu (Enter)..."
                className="w-full h-8 pl-8 pr-7 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <nav className="space-y-1" aria-label="Settings navigation">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = isItemActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        isActive
                          ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-xs font-bold"
                          : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 font-semibold"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? "text-white dark:text-gray-900"
                            : "text-gray-400 dark:text-gray-500"
                        }`}
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="truncate">{item.label}</span>
                        <span
                          className={`text-[11px] font-normal truncate ${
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
                <div className="px-3 py-4 text-center text-xs text-gray-500">
                  Tidak ada menu yang cocok dengan &ldquo;{query}&rdquo;
                </div>
              )}
            </nav>
          </div>

          <div className="mt-6 border-t border-gray-100 dark:border-gray-800 pt-3">
            <button
              type="button"
              onClick={() => {
                logout();
                router.replace(
                  `/login?callbackUrl=${encodeURIComponent(
                    pathname || "/settings"
                  )}`
                );
              }}
              className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Content Section */}
        <section className="flex-1 min-w-0 w-full">{children}</section>
      </div>
    </div>
  );
}
