import { sessionTag } from "@/lib/support-session";

import type { LeadNotification, VisitorInfo } from "./types";

const formatTime = (date: Date) =>
  `${new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow",
    dateStyle: "short",
    timeStyle: "short",
  }).format(date)} (МСК)`;

const formatUtm = (utm?: Record<string, string>) =>
  utm && Object.keys(utm).length
    ? Object.entries(utm)
        .map(([key, value]) => `${key}=${value}`)
        .join(", ")
    : "";

export function formatLeadText(lead: LeadNotification): string {
  const utm = formatUtm(lead.utm);
  return [
    "Новая заявка",
    ...lead.rows.map(([key, value]) => `${key}: ${value}`),
    `Страница: ${lead.pageUrl || "—"}`,
    `UTM: ${utm || "—"}`,
    `Время: ${formatTime(lead.createdAt)}`,
  ].join("\n");
}

export const REPLY_HINT = "Чтобы ответить посетителю, нажмите «Ответить» на это сообщение";

export function formatSupportText(
  sessionId: string,
  text: string,
  info: VisitorInfo,
): string {
  const utm = formatUtm(info.utm);
  return [
    sessionTag(sessionId),
    info.name || "Посетитель",
    ...(info.contact ? [`Контакт: ${info.contact}`] : []),
    ...(info.topic ? [`Тема: ${info.topic}`] : []),
    `Страница: ${info.pageUrl || "—"}`,
    ...(utm ? [`UTM: ${utm}`] : []),
    "",
    text,
    ...(info.isFirstMessage ? ["", REPLY_HINT] : []),
  ].join("\n");
}
