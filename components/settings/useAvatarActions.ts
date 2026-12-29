"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://fiqriachmada-cms.vercel.app/api";

export function useAvatarActions() {
  const { user, setUser, logout } = useAuthStore();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchAvatarData = async (uid: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}/client/v1/user/avatar?userId=${encodeURIComponent(uid)}`
      );
      const json = await res.json();
      if (json.status === 403 || json.error === "ACCOUNT_BLOCKED") {
        logout();
        router.replace("/login?error=blocked");
        return;
      }
      if (json.status === 200 && json.data) {
        const fetchedUrl = json.data.avatarUrl || null;
        setAvatarUrl(fetchedUrl);
        if (user && fetchedUrl !== (user.image || null)) {
          setUser({ ...user, image: fetchedUrl || "" });
        }
      }
    } catch {
      setAvatarUrl(user?.image || null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!mounted) return;
    if (!user) {
      router.replace("/login?callbackUrl=/settings/avatar");
      return;
    }
    if (user.expiresAt && new Date(user.expiresAt).getTime() <= Date.now()) {
      logout();
      router.replace("/login?callbackUrl=/settings/avatar");
      return;
    }
    setAvatarUrl(user.image || null);
    if (user.id) {
      fetchAvatarData(user.id);
    } else {
      setLoading(false);
    }
  }, [mounted, user?.id]);

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(file.type)) {
      setMessage({
        type: "error",
        text: "Format file tidak didukung. Gunakan JPG, PNG, WEBP, atau GIF.",
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: "error", text: "Ukuran gambar maksimal 2 MB." });
      return;
    }

    setMessage(null);
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || !user?.id) return;
    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("userId", user.id);
      formData.append("image", selectedFile);

      const res = await fetch(`${API_BASE}/client/v1/user/avatar`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (res.ok && json.data) {
        const newUrl = json.data.avatarUrl || null;
        setAvatarUrl(newUrl);
        setUser({ ...user, image: newUrl || "" });
        clearSelection();
        setMessage({
          type: "success",
          text: json.message || "Avatar berhasil diperbarui!",
        });
      } else {
        setMessage({
          type: "error",
          text: json.message || json.error || "Gagal mengunggah avatar.",
        });
      }
    } catch {
      setMessage({ type: "error", text: "Gagal terhubung ke server CMS." });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!user?.id) return;
    setDeleting(true);
    setMessage(null);

    try {
      const res = await fetch(
        `${API_BASE}/client/v1/user/avatar?userId=${encodeURIComponent(user.id)}`,
        { method: "DELETE" }
      );
      const json = await res.json();

      if (res.ok) {
        setAvatarUrl(null);
        setUser({ ...user, image: "" });
        clearSelection();
        setMessage({
          type: "success",
          text: json.message || "Avatar berhasil dihapus!",
        });
      } else {
        setMessage({
          type: "error",
          text: json.message || json.error || "Gagal menghapus avatar.",
        });
      }
    } catch {
      setMessage({ type: "error", text: "Gagal terhubung ke server CMS." });
    } finally {
      setDeleting(false);
    }
  };

  return {
    user,
    mounted,
    fileInputRef,
    avatarUrl,
    currentAvatar: previewUrl || avatarUrl,
    selectedFile,
    loading,
    uploading,
    deleting,
    message,
    handleSelectFile,
    handleUpload,
    handleDelete,
    clearSelection,
  };
}
