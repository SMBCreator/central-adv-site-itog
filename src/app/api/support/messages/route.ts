import { and, asc, eq, gt } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { chatMessages, chatSessions } from "@/db/schema";
import { SESSION_ID_RE } from "@/lib/support-session";

export const dynamic = "force-dynamic";

/** New messages of one chat session. The unguessable session id is the only credential. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const session = searchParams.get("session") ?? "";
  const after = Number.parseInt(searchParams.get("after") ?? "0", 10);

  if (!SESSION_ID_RE.test(session)) {
    return NextResponse.json({ messages: [] }, { status: 400 });
  }

  const db = getDb();
  if (!db) return NextResponse.json({ messages: [] });

  try {
    const rows = await db
      .select({
        id: chatMessages.id,
        direction: chatMessages.direction,
        text: chatMessages.text,
        createdAt: chatMessages.createdAt,
      })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.sessionId, session),
          gt(chatMessages.id, Number.isFinite(after) && after > 0 ? after : 0),
        ),
      )
      .orderBy(asc(chatMessages.id))
      .limit(100);

    await db
      .update(chatSessions)
      .set({ lastSeenAt: new Date() })
      .where(eq(chatSessions.id, session));

    return NextResponse.json(
      { messages: rows },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[support] poll failed:", error);
    return NextResponse.json({ messages: [] }, { status: 500 });
  }
}
