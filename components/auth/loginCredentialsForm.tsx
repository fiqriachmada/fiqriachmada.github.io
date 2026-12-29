"use client";

import React, { useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";

interface LoginCredentialsFormProps {
  identifier: string;
  password: string;
  loading: boolean;
  onIdentifierChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function LoginCredentialsForm({
  identifier,
  password,
  loading,
  onIdentifierChange,
  onPasswordChange,
  onSubmit,
}: LoginCredentialsFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
          Email atau Username
        </label>
        <input
          type="text"
          value={identifier}
          onChange={(e) => onIdentifierChange(e.target.value)}
          disabled={loading}
          placeholder="email@domain.com atau username"
          className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
          Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            disabled={loading}
            placeholder="Masukkan password Anda"
            className="w-full h-10 px-3 pr-10 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !identifier.trim() || !password}
        className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-gray-900 text-white dark:bg-white dark:text-gray-900 hover:opacity-90 transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <LogIn className="w-4 h-4" />
        <span>{loading ? "Signing in..." : "Sign in with Password"}</span>
      </button>
    </form>
  );
}
