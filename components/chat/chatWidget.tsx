"use client";

import dayjs from "dayjs";
import { MessageCircle, Send, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FormEvent, KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { GUEST, useChat } from "./useChat";

// Variabel tema, supaya kontrasnya cukup di semua tema termasuk neo
const ACCENT = "bg-[var(--text-main)] text-[var(--bg-card)]";
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";

export default function ChatWidget() {
  const owner = useAuthStore((state) => state.user?.id) ?? GUEST;
  const [mounted, setMounted] = useState(false);

  // Sesi dan cache ada di localStorage, belum tersedia di HTML statis
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  // key: ganti akun = mulai dari state dan cache yang bersih
  return <Chat key={owner} owner={owner} />;
}

function Chat({ owner }: { owner: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const { messages, conversationId, unread, error, busy, loadMore, send, end } = useChat(owner, open);
  const list = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  // Jarak dari bawah dijaga, supaya posisi baca tidak loncat saat pesan lama dimuat
  const fromBottom = useRef(0);

  useLayoutEffect(() => {
    const element = list.current;
    if (element) element.scrollTop = element.scrollHeight - element.clientHeight - fromBottom.current;
  }, [messages, open]);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const handleScroll = () => {
    const element = list.current;
    if (!element) return;
    const distance = element.scrollHeight - element.clientHeight - element.scrollTop;
    fromBottom.current = distance < 40 ? 0 : distance;
    if (element.scrollTop < 60) void loadMore();
  };

  const close = () => {
    setOpen(false);
    fromBottom.current = 0;
    toggle.current?.focus();
  };

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    fromBottom.current = 0;
    if (await send(body)) setText("");
    input.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  const showUnread = unread && !open;

  return (
    <div className="fixed bottom-6 left-6 z-40 flex flex-col items-start gap-3">
      {open && (
        <section
          role="dialog"
          aria-label="Chat dengan Fiqri"
          onKeyDown={(event) => event.key === "Escape" && close()}
          className="flex h-[min(30rem,calc(100dvh-7rem))] w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white text-gray-900 shadow-2xl dark:border-gray-800 dark:bg-gray-900 dark:text-gray-100 sm:w-96">
          <header className="flex items-center justify-between gap-2 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <h2 className="font-semibold">Chat dengan Fiqri</h2>
            {owner === GUEST && conversationId && (
              <button
                type="button"
                disabled={busy}
                className={cn("rounded-lg px-2 py-1 text-xs font-semibold hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-gray-800", FOCUS)}
                onClick={() => {
                  if (window.confirm("Akhiri dan hapus chat ini?")) void end();
                }}>
                Akhiri chat
              </button>
            )}
          </header>

          {owner === GUEST && (
            <p className="border-b border-gray-200 bg-gray-100 px-4 py-2 text-xs text-gray-700 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-300">
              Chat tamu dihapus setelah 7 hari.{" "}
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(pathname === "/login" ? "/" : pathname)}`}
                className="font-semibold underline underline-offset-2">
                Login untuk menyimpan
              </Link>
            </p>
          )}

          <div
            ref={list}
            role="log"
            aria-label="Isi chat"
            tabIndex={0}
            onScroll={handleScroll}
            className="flex-1 space-y-2 overflow-y-auto p-4">
            {messages.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-600 dark:text-gray-300">
                Halo! Ada yang bisa dibantu? Tulis pesanmu di bawah.
              </p>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "w-fit max-w-[85%] rounded-lg px-3 py-2 text-sm",
                  message.is_admin ? "border border-[var(--border-color)]" : cn("ml-auto", ACCENT)
                )}>
                <span className="sr-only">{message.is_admin ? "Fiqri: " : "Kamu: "}</span>
                <p className="whitespace-pre-wrap break-words">{message.body}</p>
                <time dateTime={message.created_at} className="mt-1 block text-right text-[10px] opacity-80">
                  {dayjs(message.created_at).format("DD/MM HH:mm")}
                </time>
              </div>
            ))}
          </div>

          {error && (
            <p role="alert" className="px-4 pb-2 text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <form onSubmit={submit} className="flex items-end gap-2 border-t border-gray-200 p-3 dark:border-gray-800">
            <textarea
              ref={input}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={2000}
              rows={2}
              aria-label="Tulis pesan"
              placeholder="Tulis pesan..."
              className={cn("flex-1 resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-base dark:border-gray-800 dark:bg-gray-950 sm:text-sm", FOCUS)}
            />
            <button
              type="submit"
              aria-label="Kirim"
              disabled={busy || !text.trim()}
              className={cn("rounded-xl p-2.5 disabled:opacity-50", ACCENT, FOCUS)}>
              <Send className="size-4" />
            </button>
          </form>
        </section>
      )}

      <button
        ref={toggle}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? "Tutup chat" : showUnread ? "Buka chat, ada balasan baru" : "Buka chat"}
        className={cn("relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full shadow-lg transition-opacity hover:opacity-90", ACCENT, FOCUS)}>
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {showUnread && (
          <span className="absolute right-0 top-0 h-4 w-4 rounded-full border-2 border-white bg-red-600" />
        )}
      </button>
    </div>
  );
}
