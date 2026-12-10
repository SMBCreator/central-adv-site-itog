import {
  bigint,
  index,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const chatSessions = pgTable("chat_sessions", {
  id: text("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  visitorName: text("visitor_name"),
  visitorContact: text("visitor_contact"),
  pageUrl: text("page_url"),
  utm: jsonb("utm").$type<Record<string, string>>().notNull().default({}),
});

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: serial("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => chatSessions.id, { onDelete: "cascade" }),
    direction: text("direction").$type<"visitor" | "manager">().notNull(),
    text: text("text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /** Message id of a manager reply in the VK conversation (unique when set). */
    externalMessageId: bigint("telegram_message_id", { mode: "number" }),
  },
  (table) => [index("chat_messages_session_idx").on(table.sessionId, table.id)],
);

/** Processed VK Callback API event ids: VK re-delivers an event until it gets "ok". */
export const vkEvents = pgTable("vk_events", {
  eventId: text("event_id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ChatMessageRow = typeof chatMessages.$inferSelect;
