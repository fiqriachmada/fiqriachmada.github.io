"use client";

import React from "react";
import Link from "next/link";
import { Save, CheckCircle2 } from "lucide-react";

interface ProfileFormProps {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  saving: boolean;
  message: { type: "success" | "error"; text: string } | null;
  onFirstNameChange: (value: string) => void;
  onLastNameChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ProfileForm({
  firstName,
  lastName,
  username,
  email,
  saving,
  message,
  onFirstNameChange,
  onLastNameChange,
  onSubmit,
}: ProfileFormProps) {
  return (
    <form onSubmit={onSubmit} className="p-6 space-y-4">
      {message && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            First Name
          </label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => onFirstNameChange(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="First name"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Last Name
          </label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => onLastNameChange(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Last name"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-gray-400 dark:text-gray-500">
            Username
          </label>
          <Link
            href="/settings/username"
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Ubah di tab Username →
          </Link>
        </div>
        <input
          type="text"
          value={username}
          disabled
          readOnly
          className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-800/50 text-sm font-mono text-gray-500 cursor-not-allowed"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-gray-400 dark:text-gray-500">
          Email Address (Verified)
        </label>
        <input
          type="email"
          value={email}
          disabled
          readOnly
          className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-800/50 text-sm text-gray-500 cursor-not-allowed"
        />
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gray-900 text-white dark:bg-white dark:text-gray-900 hover:opacity-90 transition cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Changes"}</span>
        </button>
      </div>
    </form>
  );
}
