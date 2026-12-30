import { useAuthStore } from "@/store/auth-store";

// Panggil API akun di CMS dengan token login. Token ditolak = sesi berakhir, halaman mengarahkan ke login.
export async function authFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${useAuthStore.getState().user?.token ?? ""}`);
  const response = await fetch(url, { ...init, headers });
  if (response.status === 401) useAuthStore.getState().logout();
  return response;
}
