"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { SettingsProfileHeader } from "@/components/settings/settingsProfileHeader";
import { ProfileForm } from "@/components/settings/profileForm";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://fiqriachmada-cms.vercel.app/api";

export default function UserSettingsPage() {
  const { user, setUser, logout } = useAuthStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Client-side Route Guard
  useEffect(() => {
    if (!mounted) return;
    if (!user) {
      router.replace("/login?callbackUrl=/settings");
      return;
    }
    if (user.expiresAt && new Date(user.expiresAt).getTime() <= Date.now()) {
      logout();
      router.replace("/login?callbackUrl=/settings");
      return;
    }

    setFirstName(user.firstName || user.name?.split(" ")[0] || "");
    setLastName(user.lastName || user.name?.split(" ").slice(1).join(" ") || "");
    setUsername(user.username || user.email?.split("@")[0] || "");

    // Sinkronisasi profil terbaru dari CMS Client API
    if (user.id || user.email) {
      const query = user.id
        ? `id=${encodeURIComponent(user.id)}`
        : `email=${encodeURIComponent(user.email)}`;
      fetch(`${API_BASE}/client/v1/user/settings?${query}`)
        .then((res) => res.json())
        .then((json) => {
          if (json.status === 403 || json.error === "ACCOUNT_BLOCKED") {
            logout();
            router.replace("/login?error=blocked");
            return;
          }
          if (json.status === 200 && json.data) {
            const d = json.data;
            setFirstName(d.firstName || "");
            setLastName(d.lastName || "");
            setUsername(d.username || "");
            const fullName =
              [d.firstName, d.lastName].filter(Boolean).join(" ") ||
              d.username ||
              user.name;
            const sessionDays = Number(d.sessionDays) || user.sessionDays || 30;
            const loginTime = user.loginAt ? new Date(user.loginAt).getTime() : Date.now();
            const computedExpiresAt = new Date(
              loginTime + sessionDays * 24 * 60 * 60 * 1000
            );
            if (computedExpiresAt.getTime() <= Date.now()) {
              logout();
              router.replace("/login?callbackUrl=/settings");
              return;
            }
            setUser({
              ...user,
              id: d.id,
              name: fullName,
              firstName: d.firstName,
              lastName: d.lastName,
              username: d.username,
              image: d.image || user.image,
              role: d.role,
              roleName: d.roleName,
              userType: d.roleName || d.role,
              loginType: d.loginType,
              loginTypeName: d.loginTypeName,
              hasPassword: Boolean(d.hasPassword),
              sessionDays,
              loginAt: user.loginAt || new Date(loginTime).toISOString(),
              expiresAt: computedExpiresAt.toISOString(),
            });
          }
        })
        .catch(() => {});
    }
  }, [mounted, user?.id]);

  if (!mounted || !user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-xs font-semibold text-gray-500 animate-pulse">
          Memeriksa sesi autentikasi...
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch(`${API_BASE}/client/v1/user/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, firstName, lastName }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        const d = json.data;
        const fullName =
          [d.firstName, d.lastName].filter(Boolean).join(" ") ||
          d.username ||
          user.name;
        setUser({
          ...user,
          name: fullName,
          firstName: d.firstName,
          lastName: d.lastName,
          username: d.username || username,
        });
        setMessage({ type: "success", text: "Profil berhasil diperbarui!" });
      } else {
        setMessage({
          type: "error",
          text: json.message || "Gagal memperbarui profil.",
        });
      }
    } catch {
      setMessage({ type: "error", text: "Gagal terhubung ke server CMS." });
    } finally {
      setSaving(false);
    }
  };

  const fullName =
    [firstName, lastName].filter(Boolean).join(" ") || user.name || "User";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
          Account Settings
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Kelola informasi profil dan preferensi akun Anda.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden">
        <SettingsProfileHeader
          user={user}
          fullName={fullName}
          username={username}
          onSignOut={() => {
            logout();
            router.replace("/login?callbackUrl=%2Fsettings");
          }}
        />
        <ProfileForm
          firstName={firstName}
          lastName={lastName}
          username={username}
          email={user.email}
          saving={saving}
          message={message}
          onFirstNameChange={setFirstName}
          onLastNameChange={setLastName}
          onSubmit={handleSave}
        />
      </div>
    </div>
  );
}
