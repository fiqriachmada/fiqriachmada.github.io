import React from "react";
import { User as UserIcon, Camera, AtSign, KeyRound } from "lucide-react";

export interface SettingsNavItem {
  href: string;
  label: string;
  description: string;
  keywords: string;
  icon: React.ElementType;
}

export const SETTINGS_NAV_ITEMS: SettingsNavItem[] = [
  {
    href: "/settings",
    label: "Profile",
    description: "Informasi & nama profil",
    keywords: "profile profil nama first name last name email",
    icon: UserIcon,
  },
  {
    href: "/settings/avatar",
    label: "Avatar",
    description: "Foto profil akun",
    keywords: "avatar foto photo gambar image profile picture",
    icon: Camera,
  },
  {
    href: "/settings/username",
    label: "Username",
    description: "Kelola & riwayat username",
    keywords: "username handle id riwayat history cooldown",
    icon: AtSign,
  },
  {
    href: "/settings/password",
    label: "Password",
    description: "Keamanan & ganti password",
    keywords: "password kata sandi keamanan security",
    icon: KeyRound,
  },
];
