"use client";

import React from "react";
import { Camera, CheckCircle2, AlertCircle } from "lucide-react";
import { useAvatarActions } from "@/components/settings/useAvatarActions";
import { AvatarEditorCard } from "@/components/settings/avatarEditorCard";

export default function UserAvatarPage() {
  const {
    user,
    mounted,
    fileInputRef,
    avatarUrl,
    currentAvatar,
    selectedFile,
    loading,
    uploading,
    deleting,
    message,
    handleSelectFile,
    handleUpload,
    handleDelete,
    clearSelection,
  } = useAvatarActions();

  if (!mounted || !user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-xs font-semibold text-gray-500 animate-pulse">
          Memeriksa sesi autentikasi...
        </div>
      </div>
    );
  }

  const initials =
    `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() ||
    user.name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ||
    user.username?.[0]?.toUpperCase() ||
    "U";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
          Change Avatar
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Perbarui atau hapus foto profil akun Anda.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-500" />
            Foto Profil (Avatar)
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Unggah foto profil Anda dengan format JPG, PNG, WEBP, atau GIF (maksimal 2 MB).
          </p>
        </div>

        <div className="p-6 space-y-4">
          {message && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                message.type === "success"
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                  : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
              }`}
            >
              {message.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <AvatarEditorCard
            fileInputRef={fileInputRef}
            currentAvatar={currentAvatar}
            avatarUrl={avatarUrl}
            altText={user.username || user.name || "User Avatar"}
            initials={initials}
            selectedFile={selectedFile}
            loading={loading}
            uploading={uploading}
            deleting={deleting}
            onSelectFile={handleSelectFile}
            onUpload={handleUpload}
            onDelete={handleDelete}
            onClearSelection={clearSelection}
          />
        </div>
      </div>
    </div>
  );
}
