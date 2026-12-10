import { createHash, timingSafeEqual } from "node:crypto";

import { like } from "drizzle-orm";

import { getDb } from "@/db";
import { chatMessages, chatSessions, vkEvents } from "@/db/schema";
import { clean } from "@/lib/notify";
import { SESSION_TAG_RE } from "@/lib/support-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type VkMessage = {
  conversation_message_id?: number;
  peer_id?: number;
  from_id?: number;
  text?: string;
  reply_message?: VkMessage;
  fwd_messages?: VkMessage[];
};

type VkCallbackBody = {
  type?: string;
  secret?: string;
  group_id?: number;
  event_id?: string;
  object?: { message?: VkMessage } & VkMessage;
};

const text = (body: string, status = 200) =>
  new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });

const ok = () => text("ok");

const sameSecret = (given: string, expected: string) => {
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
};

/** Session tag from the replied-to message, or from forwarded messages. */
function findTag(message: VkMessage): string | null {
  const candidates = [message.reply_message?.text, ...(message.fwd_messages ?? []).map((m) => m.text)];
  for (const candidate of candidates) {
    const tag = candidate?.match(SESSION_TAG_RE)?.[1];
    if (tag) return tag.toLowerCase();
  }
  return null;
}

/**
 * VK Callback API endpoint (community messages). A manager "Reply" to a chat
 * message of the bot is matched to the visitor session by its #s_XXXXXX tag and
 * stored for the site chat to pick up. Must answer plain-text "ok" within 5 s.
 */
export async function POST(request: Request) {
  const secret = process.env.VK_SECRET_KEY;
  const body = (await request.json().catch(() => null)) as VkCallbackBody | null;

  if (!secret || !body || typeof body.secret !== "string" || !sameSecret(body.secret, secret)) {
    return text("forbidden", 403);
  }

  const groupId = process.env.VK_GROUP_ID;
  if (groupId && String(body.group_id) !== groupId) return text("forbidden", 403);

  if (body.type === "confirmation") {
    const code = process.env.VK_CONFIRMATION_CODE;
    return code ? text(code) : text("confirmation code is not configured", 500);
  }

  if (body.type !== "message_new") return ok();

  try {
    const message = body.object?.message ?? body.object;
    const peerId = process.env.VK_PEER_ID;
    const replyText = clean(message?.text, 2000);

    if (
      !message ||
      !replyText ||
      !peerId ||
      String(message.peer_id) !== peerId ||
      typeof message.from_id !== "number" ||
      message.from_id <= 0
    ) {
      return ok();
    }

    const tag = findTag(message);
    if (!tag) return ok();

    const db = getDb();
    if (!db) {
      console.error("[vk] DATABASE_URL is not set, manager reply was not saved");
      return text("database is not configured", 500);
    }

    const matches = await db
      .select({ id: chatSessions.id })
      .from(chatSessions)
      .where(like(chatSessions.id, `${tag}%`))
      .limit(2);
    if (matches.length !== 1) return ok();

    await db.transaction(async (tx) => {
      if (body.event_id) {
        const inserted = await tx
          .insert(vkEvents)
          .values({ eventId: String(body.event_id).slice(0, 100) })
          .onConflictDoNothing()
          .returning({ eventId: vkEvents.eventId });
        if (inserted.length === 0) return;
      }

      await tx
        .insert(chatMessages)
        .values({
          sessionId: matches[0].id,
          direction: "manager",
          text: replyText,
          externalMessageId: message.conversation_message_id ?? null,
        })
        .onConflictDoNothing();
    });
  } catch (error) {
    console.error("[vk] callback failed:", error);
    return text("error", 500);
  }

  return ok();
}
