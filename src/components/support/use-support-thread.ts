"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import useSWR from "swr";

import { sendSupportMessage, type SupportTopic } from "@/app/actions/support";

export type Message = {
  id: number;
  role: "bot" | "user" | "manager";
  text: string;
  privacy?: boolean;
};

type ServerMessage = {
  id: number;
  direction: "visitor" | "manager";
  text: string;
};

const STORAGE_KEY = "support:session";
const OPEN_INTERVAL = 3000;
const CLOSED_INTERVAL = 15000;

export const GREETING: Message = {
  id: 0,
  role: "bot",
  text: "Привет! Я помощник Central ADV. Чем можем помочь?",
  privacy: true,
};

const THANKS =
  "Спасибо! Передали менеджеру. Оставьте Telegram или email, если ещё не указали, — ответим в течение часа.";
const SEND_FAILED = "Не удалось отправить, попробуйте ещё раз.";
const RATE_LIMITED = "Слишком много сообщений. Подождите минуту и попробуйте снова.";

const readUtm = () => {
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  params.forEach((value, key) => {
    if (key.startsWith("utm_")) utm[key] = value.slice(0, 120);
  });
  return utm;
};

/**
 * Chat state that outlives the panel: the widget keeps it mounted so replies
 * are polled (every 3 s while open, every 15 s while closed) and unread ones counted.
 */
export function useSupportThread(open: boolean) {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const idRef = useRef(1);
  const lastServerId = useRef(0);
  const restored = useRef(false);
  const thanked = useRef(false);
  const openRef = useRef(open);

  useEffect(() => {
    openRef.current = open;
    if (open) setUnread(0);
  }, [open]);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && /^[a-z0-9]{8,12}$/.test(saved)) setSessionId(saved);
  }, []);

  const push = useCallback((role: Message["role"], text: string) => {
    setMessages((prev) => [...prev, { id: idRef.current++, role, text }]);
  }, []);

  const handleServerMessages = useCallback(
    (incoming: ServerMessage[]) => {
      const fresh = incoming.filter((m) => m.id > lastServerId.current);
      if (!fresh.length) return;
      lastServerId.current = fresh[fresh.length - 1].id;

      const wasRestored = restored.current;
      restored.current = true;
      const visible = fresh.filter((m) => !wasRestored || m.direction === "manager");
      if (!wasRestored) thanked.current = true;
      if (!visible.length) return;

      setMessages((prev) => [
        ...prev,
        ...visible.map((m) => ({
          id: idRef.current++,
          role: m.direction === "manager" ? ("manager" as const) : ("user" as const),
          text: m.text,
        })),
      ]);
      const replies = visible.filter((m) => m.direction === "manager").length;
      if (wasRestored && replies && !openRef.current) setUnread((n) => n + replies);
    },
    [],
  );

  useSWR(
    sessionId ? (["support-messages", sessionId] as const) : null,
    async ([, session]) => {
      const res = await fetch(
        `/api/support/messages?session=${session}&after=${lastServerId.current}`,
        { cache: "no-store" },
      );
      if (!res.ok) throw new Error("poll failed");
      return ((await res.json()) as { messages: ServerMessage[] }).messages;
    },
    {
      refreshInterval: open ? OPEN_INTERVAL : CLOSED_INTERVAL,
      revalidateOnFocus: false,
      onSuccess: handleServerMessages,
    },
  );

  const botReply = useCallback(
    (text: string) => {
      setTyping(true);
      window.setTimeout(() => {
        setTyping(false);
        push("bot", text);
      }, 700);
    },
    [push],
  );

  const send = useCallback(
    async (text: string, topic: SupportTopic) => {
      push("user", text);
      let result: Awaited<ReturnType<typeof sendSupportMessage>>;
      try {
        result = await sendSupportMessage({
          topic,
          text,
          sessionId,
          pageUrl: window.location.href,
          utm: readUtm(),
        });
      } catch (error) {
        console.error("[support] send failed:", error);
        result = { ok: false, error: "failed" };
      }

      if (!result.ok) {
        botReply(result.error === "rate" ? RATE_LIMITED : SEND_FAILED);
        return;
      }
      if (result.sessionId && result.sessionId !== sessionId) {
        restored.current = true;
        window.localStorage.setItem(STORAGE_KEY, result.sessionId);
        setSessionId(result.sessionId);
      }
      if (!thanked.current) {
        thanked.current = true;
        botReply(THANKS);
      }
    },
    [botReply, push, sessionId],
  );

  return { messages, typing, unread, push, botReply, send };
}
