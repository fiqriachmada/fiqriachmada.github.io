"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getVisitorId as getOrCreateVisitorId } from "@/components/analytics/analyticsTracker";
import { useAuthStore } from "@/store/auth-store";

export const GUEST = "guest";
// Situs ini statis, jadi chat memakai API milik personal-site
const CHAT_API =
  process.env.NEXT_PUBLIC_CHAT_API_URL || "https://fiqriachmada.netlify.app/api/chat";
const GUEST_TOKEN_KEY = "fa_chat_guest";
const PUSHER_KEY = process.env.NEXT_PUBLIC_PUSHER_KEY;
const PUSHER_CLUSTER = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
const CACHE_KEY = "fa_chat";
const CACHE_LIMIT = 200;

export type ChatMessage = {
  id: string;
  is_admin: boolean;
  body: string;
  created_at: string;
};
type Chat = { conversationId: string | null; messages: ChatMessage[]; hasMore: boolean };
type ChatPage = Chat & { unread: boolean };

const EMPTY: Chat = { conversationId: null, messages: [], hasMore: false };

// Cache milik akun lain (atau tamu sebelum login) dibuang, supaya aman di komputer bersama.
function readCache(owner: string): Chat {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
    if (cached?.owner === owner && Array.isArray(cached.messages)) {
      return {
        conversationId: cached.conversationId,
        messages: cached.messages,
        hasMore: cached.hasMore,
      };
    }
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // localStorage diblokir atau isinya rusak: ambil dari server saja
  }
  return EMPTY;
}

function writeCache(owner: string, chat: Chat) {
  try {
    if (!chat.conversationId) return localStorage.removeItem(CACHE_KEY);
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        owner,
        conversationId: chat.conversationId,
        messages: chat.messages.slice(-CACHE_LIMIT),
        hasMore: chat.hasMore || chat.messages.length > CACHE_LIMIT,
      })
    );
  } catch {
    // penyimpanan penuh atau diblokir: chat tetap jalan tanpa cache
  }
}

function merge(current: ChatMessage[], incoming: ChatMessage[]) {
  const byId = new Map([...current, ...incoming].map((message) => [message.id, message]));
  if (byId.size === current.length) return current;
  return [...byId.values()].sort(
    (a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)
  );
}

function getVisitorId() {
  try {
    return getOrCreateVisitorId();
  } catch {
    return undefined; // localStorage diblokir: server yang membuatkan
  }
}

let memoryToken: string | null = null; // dipakai kalau localStorage diblokir

function readGuestToken() {
  try {
    return localStorage.getItem(GUEST_TOKEN_KEY);
  } catch {
    return memoryToken;
  }
}

function writeGuestToken(token: string | null) {
  memoryToken = token;
  try {
    if (token) localStorage.setItem(GUEST_TOKEN_KEY, token);
    else localStorage.removeItem(GUEST_TOKEN_KEY);
  } catch {
    // memoryToken sudah cukup selama halaman terbuka
  }
}

async function request<T>(query: string, init?: RequestInit): Promise<T> {
  const { user, logout } = useAuthStore.getState();
  const guestToken = readGuestToken();
  const headers = new Headers(init?.headers);
  if (user) headers.set("Authorization", `Bearer ${user.token}`);
  if (guestToken) headers.set("X-Chat-Guest", guestToken);

  const response = await fetch(`${CHAT_API}${query}`, { cache: "no-store", ...init, headers });
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && useAuthStore.getState().user?.token === user?.token) logout();
    throw Object.assign(new Error(json?.message ?? "Chat sedang bermasalah, coba lagi"), {
      status: response.status,
    });
  }
  if (json?.data?.guestToken) writeGuestToken(json.data.guestToken);
  // Chat sudah pindah ke akun, diakhiri, atau dihapus. Token yang lebih baru jangan ikut terhapus
  else if (guestToken && (user || !json?.data?.conversationId) && readGuestToken() === guestToken) {
    writeGuestToken(null);
  }
  return json?.data;
}

export function useChat(owner: string, open: boolean) {
  const [chat, setChat] = useState<Chat>(() => readCache(owner));
  const [unread, setUnread] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const latest = useRef(chat);
  // Naik setiap kali chat berubah lewat kirim/akhiri; hasil polling yang lebih lama diabaikan
  const version = useRef(0);
  const loadingMore = useRef(false);
  const pending = useRef<{ id: string; body: string } | null>(null);

  const commit = useCallback(
    (next: Chat) => {
      latest.current = next;
      setChat(next);
      writeCache(owner, next);
    },
    [owner]
  );

  const poll = useCallback(async () => {
    const { conversationId, messages } = latest.current;
    const startedAt = version.current;
    const params = new URLSearchParams(open ? { open: "1" } : {});
    const last = messages.at(-1);
    if (conversationId && last) {
      params.set("conversation", conversationId);
      params.set("after", last.created_at);
    }
    try {
      const page = await request<ChatPage>(`?${params}`);
      if (startedAt !== version.current) return;
      setUnread(page.unread);
      if (page.conversationId !== conversationId || !last) {
        commit({ conversationId: page.conversationId, messages: page.messages, hasMore: page.hasMore });
      } else {
        const merged = merge(latest.current.messages, page.messages);
        if (merged !== latest.current.messages) commit({ ...latest.current, messages: merged });
      }
    } catch {
      // Polling berikutnya mencoba lagi
    }
  }, [commit, open]);

  // Pengunjung yang belum pernah chat tidak perlu membebani server
  const active = open || owner !== GUEST || chat.conversationId !== null;
  useEffect(() => {
    if (!active) return;
    const tick = () => {
      if (!document.hidden) void poll();
    };
    tick();
    const timer = setInterval(tick, open && !live ? 5_000 : 60_000);
    return () => clearInterval(timer);
  }, [active, open, live, poll]);

  // Tersambung hanya selama kotak chat terbuka, untuk menghemat kuota koneksi Pusher
  const { conversationId } = chat;
  useEffect(() => {
    if (!open || !conversationId || !PUSHER_KEY || !PUSHER_CLUSTER) return;
    let disconnect = () => {};
    let cancelled = false;
    import("pusher-js")
      .then(({ default: Pusher }) => {
        if (cancelled) return;
        const client = new Pusher(PUSHER_KEY, { cluster: PUSHER_CLUSTER });
        disconnect = () => client.disconnect();
        client
          .subscribe(`chat-${conversationId}`)
          .bind("changed", () => void poll())
          .bind("pusher:subscription_succeeded", () => setLive(true));
        client.connection.bind("state_change", ({ current }: { current: string }) => {
          if (current !== "connected") setLive(false);
        });
      })
      .catch(() => {}); // polling tetap berjalan
    return () => {
      cancelled = true;
      disconnect();
      setLive(false);
    };
  }, [conversationId, open, poll]);

  const loadMore = async () => {
    const { conversationId, messages, hasMore } = latest.current;
    if (!hasMore || !messages[0] || loadingMore.current) return;
    loadingMore.current = true;
    const startedAt = version.current;
    try {
      const page = await request<ChatPage>(`?before=${messages[0].id}`);
      if (startedAt === version.current && page.conversationId === conversationId) {
        commit({
          conversationId,
          messages: merge(latest.current.messages, page.messages),
          hasMore: page.hasMore,
        });
      }
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      loadingMore.current = false;
    }
  };

  const send = async (body: string) => {
    // Kirim ulang teks yang sama memakai ID yang sama, supaya tidak dobel
    if (pending.current?.body !== body) pending.current = { id: crypto.randomUUID(), body };
    setBusy(true);
    setError(null);
    try {
      const sent = await request<{ conversationId: string; message: ChatMessage }>("", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...pending.current, visitorId: getVisitorId() }),
      });
      pending.current = null;
      version.current++;
      const { conversationId, messages, hasMore } = latest.current;
      const same = conversationId === sent.conversationId;
      commit({
        conversationId: sent.conversationId,
        messages: same ? merge(messages, [sent.message]) : [sent.message],
        hasMore: same ? hasMore : conversationId !== null,
      });
      return true;
    } catch (cause) {
      if ((cause as { status?: number }).status === 409) pending.current = null;
      setError((cause as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const end = async () => {
    setBusy(true);
    setError(null);
    try {
      await request("", { method: "DELETE" });
      version.current++;
      pending.current = null;
      setUnread(false);
      commit(EMPTY);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return { ...chat, unread, error, busy, loadMore, send, end };
}
