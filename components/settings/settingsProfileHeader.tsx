"use client";

import React from "react";
import { Shield, Mail, LogOut, User as UserIcon, KeyRound } from "lucide-react";
import type { AuthUser } from "@/store/auth-store";

interface SettingsProfileHeaderProps {
  user: AuthUser;
  fullName: string;
  username: string;
  onSignOut: () => void;
}

export function SettingsProfileHeader({
  user,
  fullName,
  username,
  onSignOut,
}: SettingsProfileHeaderProps) {
  return (
    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        {user.image ? (
          <img
            src={user.image}
            alt={fullName}
            className="w-16 h-16 rounded-full border-2 border-blue-500/30 object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-gray-800 text-white flex items-center justify-center font-bold text-lg">
            <UserIcon className="w-7 h-7" />
          </div>
        )}
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {fullName}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {user.email} {username ? `• @${username}` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Shield className="w-3 h-3" />
              {user.roleName || user.userType || "Regular"}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <Mail className="w-3 h-3" />
              {user.loginTypeName || user.loginType || "Google"}
            </span>
            {user.loginType !== "credentials" && user.hasPassword && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <KeyRound className="w-3 h-3" />
                Password
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onSignOut}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition cursor-pointer self-start sm:self-center"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>Sign Out</span>
      </button>
    </div>
  );
}
