"use client";

import React from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordInputFieldProps {
  label: string;
  value: string;
  visible: boolean;
  disabled: boolean;
  placeholder: string;
  onChange: (value: string) => void;
  onToggleVisible: () => void;
}

export function PasswordInputField({
  label,
  value,
  visible,
  disabled,
  placeholder,
  onChange,
  onToggleVisible,
}: PasswordInputFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full h-10 px-3 pr-10 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={onToggleVisible}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
