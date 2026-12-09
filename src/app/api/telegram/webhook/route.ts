import { NextResponse } from "next/server";

type TelegramUpdate = {
  message?: {
    text?: string;
    reply_to_message?: { text?: string };
  };
};

const SESSION_TAG_RE = /#([a-z0-9]{6,24})/i;

/**
 * Telegram webhook for the support bot. Point the bot at it with:
 *   setWebhook?url=<site>/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>
 * A manager reply (Telegram "Reply" on a forwarded chat message) is matched to
 * the visitor session by its #tag. Storing the reply for the site chat needs a
 * database, which is not connected yet, so for now the match is only logged.
 */
export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || request.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const update = (await request.json().catch(() => null)) as TelegramUpdate | null;
  const reply = update?.message?.text;
  const original = update?.message?.reply_to_message?.text;
  const sessionId = original?.match(SESSION_TAG_RE)?.[1];

  if (reply && sessionId) {
    console.log("[telegram] reply for session", sessionId, ":", reply.slice(0, 200));
  }

  return NextResponse.json({ ok: true });
}
