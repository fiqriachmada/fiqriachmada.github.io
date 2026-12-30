import type { AuthUser } from "@/store/auth-store";

export interface AuthLoginPayload {
  id: string;
  email: string;
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
  image?: string | null;
  role?: string;
  roleName?: string;
  loginType?: string;
  loginTypeName?: string;
  hasPassword?: boolean;
  sessionDays?: number;
  expiresAt?: string;
  token: string;
}

export function buildUserSession(u: AuthLoginPayload): AuthUser {
  const fullName =
    u.name || [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || "User";

  const sessionDays = Number(u.sessionDays) || 30;
  const loginAt = new Date().toISOString();
  const expiresAt =
    u.expiresAt ||
    new Date(Date.now() + sessionDays * 24 * 60 * 60 * 1000).toISOString();

  return {
    id: u.id,
    name: fullName,
    firstName: u.firstName || null,
    lastName: u.lastName || null,
    username: u.username || null,
    email: u.email,
    image: u.image || null,
    role: u.role || "regular_user",
    roleName: u.roleName || "Regular",
    userType: u.roleName || u.role || "Regular",
    loginType: u.loginType || "google",
    loginTypeName: u.loginTypeName || u.loginType || "Google",
    hasPassword: Boolean(u.hasPassword),
    loginAt,
    expiresAt,
    sessionDays,
    token: u.token,
  };
}
