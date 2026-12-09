"use client";

import { useEffect, useRef, useState } from "react";

import { ArrowUp, Briefcase, CircleHelp, PenLine, X } from "lucide-react";

import { sendSupportMessage, type SupportTopic } from "@/app/actions/support";
import { Button } from "@/components/ui/button";
import { PRIVACY_URL } from "@/lib/chat-flow.config";
import { cn } from "@/lib/utils";

type Message = { id: number; role: "bot" | "user"; text: string; privacy?: boolean };

const newSessionId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) =>
    (b % 36).toString(36),
  ).join("");

const STARTERS: {
  topic: SupportTopic;
  label: string;
  icon: typeof Briefcase;
  reply?: string;
}[] = [
  {
    topic: "campaign",
    label: "Обсудить кампанию",
    icon: Briefcase,
    reply:
      "Отлично! Расскажите коротко о продукте, гео и бюджете — менеджер подготовит предложение.",
  },
  {
    topic: "question",
    label: "Задать вопрос",
    icon: CircleHelp,
    reply: "Конечно, спрашивайте — ответим максимально подробно.",
  },
  { topic: "message", label: "Написать сообщение", icon: PenLine },
];

const GREETING: Message = {
  id: 0,
  role: "bot",
  text: "Привет! Я помощник Central ADV. Чем можем помочь?",
  privacy: true,
};

const THANKS =
  "Спасибо! Передали менеджеру. Оставьте Telegram или email, если ещё не указали, — ответим в течение часа.";

export function SupportChat({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [topic, setTopic] = useState<SupportTopic | null>(null);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);
  const sessionRef = useRef<string | null>(null);

  useEffect(() => {
    logRef.current?.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, typing]);

  const push = (role: Message["role"], text: string) =>
    setMessages((prev) => [...prev, { id: idRef.current++, role, text }]);

  const botReply = (text: string) => {
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      push("bot", text);
    }, 700);
  };

  const pickStarter = (starter: (typeof STARTERS)[number]) => {
    setTopic(starter.topic);
    if (starter.reply) {
      push("user", starter.label);
      botReply(starter.reply);
    }
    inputRef.current?.focus();
  };

  const submit = async () => {
    const text = draft.trim();
    if (!text || typing) return;
    setDraft("");
    push("user", text);
    sessionRef.current ??= newSessionId();
    let ok = false;
    try {
      ({ ok } = await sendSupportMessage({
        topic: topic ?? "message",
        text,
        sessionId: sessionRef.current,
      }));
    } catch {
      ok = false;
    }
    botReply(ok ? THANKS : "Не получилось отправить. Попробуйте ещё раз.");
  };

  return (
    <div className="bg-card text-card-foreground flex h-[min(32rem,calc(100svh-8rem))] w-full max-sm:h-full flex-col overflow-hidden rounded-2xl border shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
      <header className="flex items-start justify-between gap-3 border-b px-4 py-3.5">
        <div>
          <h2 className="text-sm font-semibold">Поддержка Central ADV</h2>
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Обычно отвечаем в течение часа
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Закрыть чат"
        >
          <X />
        </Button>
      </header>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-4"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed text-pretty",
              m.role === "bot"
                ? "bg-muted self-start rounded-bl-md"
                : "bg-primary text-primary-foreground self-end rounded-br-md",
            )}
          >
            <p>{m.text}</p>
            {m.privacy && (
              <p className="text-muted-foreground mt-1.5 text-[12px] leading-snug">
                Продолжая общение, вы подтверждаете, что приняли и ознакомились
                с нашей{" "}
                <a
                  href={PRIVACY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  политикой конфиденциальности
                </a>
                .
              </p>
            )}
          </div>
        ))}

        {typing && (
          <span
            className="bg-muted flex gap-1 self-start rounded-2xl rounded-bl-md px-3.5 py-3"
            aria-label="Печатает"
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="bg-muted-foreground/60 size-1.5 animate-bounce rounded-full"
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))}
          </span>
        )}

        {topic === null && !messages.some((m) => m.role === "user") && (
          <div className="mt-2 flex flex-col gap-2">
            {STARTERS.map((s) => {
              const Icon = s.icon;
              return (
                <Button
                  key={s.topic}
                  variant="outline"
                  onClick={() => pickStarter(s)}
                  className="justify-start"
                >
                  <Icon className="text-muted-foreground" />
                  {s.label}
                </Button>
              );
            })}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="border-t p-3"
      >
        <div className="bg-background focus-within:ring-ring/50 flex items-end gap-2 rounded-xl border p-2 focus-within:ring-2">
          <label htmlFor="support-input" className="sr-only">
            Сообщение
          </label>
          <textarea
            id="support-input"
            ref={inputRef}
            rows={1}
            value={draft}
            maxLength={2000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void submit();
              }
            }}
            placeholder="Напишите сообщение..."
            className="placeholder:text-muted-foreground max-h-28 min-h-8 flex-1 resize-none bg-transparent px-1.5 py-1.5 text-base outline-none field-sizing-content sm:text-sm"
          />
          <Button
            type="submit"
            size="icon-sm"
            disabled={!draft.trim() || typing}
            aria-label="Отправить"
          >
            <ArrowUp />
          </Button>
        </div>
      </form>
    </div>
  );
}
