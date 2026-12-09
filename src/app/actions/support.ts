"use server";

import { and, count, eq, gt } from "drizzle-orm";

import { getDb } from "@/db";
import { chatMessages, chatSessions } from "@/db/schema";
import {
  clean,
  isProduction,
  sendTelegramMessage,
  telegramConfigured,
} from "@/lib/notify";
import { newSessionId, SESSION_ID_RE } from "@/lib/support-session";

export type SupportTopic = "campaign" | "question" | "message";

const MAX_LENGTH = 2000;
const MAX_PER_MINUTE = 10;
const TOPIC_LABELS: Record<SupportTopic, string> = {
  campaign: "Обсудить кампанию",
  question: "Вопрос",
  message: "Сообщение",
};

export type SupportSendResult = {
  ok: boolean;
  sessionId?: string;
  messageId?: number;
  error?: "invalid" | "rate" | "failed";
};

const cleanUtm = (raw: unknown): Record<string, string> => {
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>).slice(0, 10)) {
    if (/^utm_[a-z_]{1,20}$/.test(key)) out[key] = clean(value, 120);
  }
  return out;
};

/**
 * Visitor message: stored in Postgres, then forwarded to the manager's Telegram
 * chat tagged with `#<session id>`, so a Telegram "Reply" can be matched back
 * to the visitor in /api/telegram/webhook.
 */
export async function sendSupportMessage(input: {
  topic: SupportTopic;
  text: string;
  sessionId?: string | null;
  pageUrl?: string;
  utm?: Record<string, string>;
  name?: string;
  contact?: string;
}): Promise<SupportSendResult> {
  const text = clean(input.text, MAX_LENGTH);
  const topic = input.topic in TOPIC_LABELS ? input.topic : null;
  if (!text || !topic) return { ok: false, error: "invalid" };

  const pageUrl = clean(input.pageUrl, 500);
  const utm = cleanUtm(input.utm);
  const name = clean(input.name, 120) || null;
  const contact = clean(input.contact, 200) || null;

  const db = getDb();
  if (!db || !telegramConfigured()) {
    if (isProduction()) {
      console.error(
        "[support] DATABASE_URL or Telegram env is not set, message was not delivered",
      );
      return { ok: false, error: "failed" };
    }
    console.warn("[support] DB or Telegram env is not set, message logged only:", text);
    return { ok: true, sessionId: newSessionId() };
  }

  try {
    let sessionId =
      input.sessionId && SESSION_ID_RE.test(input.sessionId) ? input.sessionId : null;

    if (sessionId) {
      const [existing] = await db
        .select({ id: chatSessions.id })
        .from(chatSessions)
        .where(eq(chatSessions.id, sessionId))
        .limit(1);
      if (!existing) sessionId = null;
    }

    if (!sessionId) {
      sessionId = newSessionId();
      await db.insert(chatSessions).values({
        id: sessionId,
        visitorName: name,
        visitorContact: contact,
        pageUrl: pageUrl || null,
        utm,
      });
    } else {
      const [recent] = await db
        .select({ n: count() })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.sessionId, sessionId),
            eq(chatMessages.direction, "visitor"),
            gt(chatMessages.createdAt, new Date(Date.now() - 60_000)),
          ),
        );
      if ((recent?.n ?? 0) >= MAX_PER_MINUTE) return { ok: false, error: "rate" };
      await db
        .update(chatSessions)
        .set({ lastSeenAt: new Date() })
        .where(eq(chatSessions.id, sessionId));
    }

    const [session] = await db
      .select()
      .from(chatSessions)
      .where(eq(chatSessions.id, sessionId))
      .limit(1);

    const meta = [
      session?.visitorName ? `Имя: ${session.visitorName}` : null,
      session?.visitorContact ? `Контакт: ${session.visitorContact}` : null,
      session?.pageUrl ? `Страница: ${session.pageUrl}` : null,
      session && Object.keys(session.utm).length
        ? `UTM: ${Object.entries(session.utm)
            .map(([k, v]) => `${k}=${v}`)
            .join(", ")}`
        : null,
    ].filter(Boolean);

    const sent = await sendTelegramMessage(
      [
        `💬 Новое сообщение #${sessionId}`,
        TOPIC_LABELS[topic],
        "",
        text,
        ...(meta.length ? ["", ...meta] : []),
      ].join("\n"),
    );
    if (!sent.ok) {
      console.error("[support] Telegram sendMessage failed");
      return { ok: false, error: "failed" };
    }

    const [row] = await db
      .insert(chatMessages)
      .values({
        sessionId,
        direction: "visitor",
        text,
        telegramMessageId: sent.messageId ?? null,
      })
      .returning({ id: chatMessages.id });

    return { ok: true, sessionId, messageId: row?.id };
  } catch (error) {
    console.error("[support] sendSupportMessage failed:", error);
    return { ok: false, error: "failed" };
  }
}

