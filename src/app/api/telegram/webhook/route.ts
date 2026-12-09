import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { chatMessages, chatSessions } from "@/db/schema";
import { clean } from "@/lib/notify";

type TelegramUpdate = {
  message?: {
    message_id?: number;
    chat?: { id?: number | string };
    text?: string;
    reply_to_message?: { text?: string; caption?: string };
  };
};

const SESSION_TAG_RE = /#([a-z0-9]{8,12})\b/i;

/**
 * Telegram webhook for the support bot. Point the bot at it with:
 *   setWebhook?url=<site>/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>
 * A manager reply (Telegram "Reply" on a forwarded chat message) is matched to
 * the visitor session by its #tag and saved for the site chat to pick up.
 */
export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || request.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const update = (await request.json().catch(() => null)) as TelegramUpdate | null;
    const message = update?.message;
    const allowedChat = process.env.TELEGRAM_CHAT_ID;
    const reply = clean(message?.text, 2000);
    const original = message?.reply_to_message;
    const tag = (original?.text ?? original?.caption)?.match(SESSION_TAG_RE)?.[1]?.toLowerCase();
    const db = getDb();

    if (
      db &&
      reply &&
      tag &&
      allowedChat &&
      String(message?.chat?.id) === String(allowedChat)
    ) {
      const [session] = await db
        .select({ id: chatSessions.id })
        .from(chatSessions)
        .where(eq(chatSessions.id, tag))
        .limit(1);

      if (session) {
        await db
          .insert(chatMessages)
          .values({
            sessionId: session.id,
            direction: "manager",
            text: reply,
            telegramMessageId: message?.message_id ?? null,
          })
          .onConflictDoNothing();
      }
    }
  } catch (error) {
    console.error("[telegram] webhook failed:", error);
  }

  return NextResponse.json({ ok: true });
}
