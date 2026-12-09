"use server";

import {
  clean,
  isProduction,
  sendTelegram,
  telegramConfigured,
} from "@/lib/notify";

export type SupportTopic = "campaign" | "question" | "message";

const MAX_LENGTH = 2000;
const TOPIC_LABELS: Record<SupportTopic, string> = {
  campaign: "Обсудить кампанию",
  question: "Вопрос",
  message: "Сообщение",
};
const SESSION_RE = /^[a-z0-9]{6,24}$/i;

/**
 * Support chat messages go to the manager's Telegram chat. Each message is
 * tagged with the chat session id, so replies made with Telegram's "Reply"
 * can be matched back to the visitor in /api/telegram/webhook.
 */
export async function sendSupportMessage(input: {
  topic: SupportTopic;
  text: string;
  sessionId: string;
}): Promise<{ ok: boolean }> {
  const text = clean(input.text, MAX_LENGTH);
  const topic = input.topic in TOPIC_LABELS ? input.topic : null;
  const sessionId = SESSION_RE.test(String(input.sessionId ?? ""))
    ? String(input.sessionId)
    : null;

  if (!text || !topic || !sessionId) return { ok: false };

  if (!telegramConfigured()) {
    if (isProduction()) {
      console.error("[support] Telegram env is not set, message was not delivered");
      return { ok: false };
    }
    console.warn("[support] Telegram env is not set, message logged only:", text);
    return { ok: true };
  }

  const sent = await sendTelegram(
    `Чат на сайте · ${TOPIC_LABELS[topic]}\n#${sessionId}\n\n${text}`,
  );
  return { ok: sent };
}
