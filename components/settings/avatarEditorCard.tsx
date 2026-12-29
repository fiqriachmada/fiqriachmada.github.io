"use client";

import React from "react";
import { Camera, Upload, Trash2 } from "lucide-react";

interface AvatarEditorCardProps {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  currentAvatar: string | null;
  avatarUrl: string | null;
  altText: string;
  initials: string;
  selectedFile: File | null;
  loading: boolean;
  uploading: boolean;
  deleting: boolean;
  onSelectFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
  onDelete: () => void;
  onClearSelection: () => void;
}

export function AvatarEditorCard({
  fileInputRef,
  currentAvatar,
  avatarUrl,
  altText,
  initials,
  selectedFile,
  loading,
  uploading,
  deleting,
  onSelectFile,
  onUpload,
  onDelete,
  onClearSelection,
}: AvatarEditorCardProps) {
  return (
    <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
      <div className="relative group">
        {currentAvatar ? (
          <img
            src={currentAvatar}
            alt={altText}
            className="h-28 w-28 rounded-full border-2 border-blue-500/30 object-cover shadow-sm"
          />
        ) : (
          <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-gray-200 dark:border-gray-800 bg-blue-500/10 text-3xl font-bold text-blue-600 dark:text-blue-400 shadow-sm">
            {initials}
          </div>
        )}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm transition-colors hover:bg-blue-600 hover:text-white cursor-pointer"
          aria-label="Change avatar"
        >
          <Camera className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={onSelectFile}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading || uploading || deleting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition cursor-pointer disabled:opacity-50"
          >
            <Camera className="w-4 h-4" />
            <span>Pilih Foto</span>
          </button>

          {selectedFile && (
            <>
              <button
                type="button"
                onClick={onUpload}
                disabled={uploading || deleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gray-900 text-white dark:bg-white dark:text-gray-900 hover:opacity-90 transition cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                <span>{uploading ? "Mengunggah..." : "Simpan Avatar"}</span>
              </button>
              <button
                type="button"
                onClick={onClearSelection}
                disabled={uploading || deleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer disabled:opacity-50"
              >
                <span>Batal</span>
              </button>
            </>
          )}

          {avatarUrl && !selectedFile && (
            <button
              type="button"
              onClick={onDelete}
              disabled={loading || uploading || deleting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>{deleting ? "Menghapus..." : "Hapus Avatar"}</span>
            </button>
          )}
        </div>

        {selectedFile ? (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            File dipilih:{" "}
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {selectedFile.name}
            </span>
          </p>
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Rekomendasi rasio 1:1 (persegi) agar tampil optimal pada lingkaran profil.
          </p>
        )}
      </div>
    </div>
  );
}
