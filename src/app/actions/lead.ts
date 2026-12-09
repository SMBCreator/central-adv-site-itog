"use server";

import { LEAD_GOALS } from "@/lib/lead-goals";
import {
  clean,
  emailConfigured,
  escapeHtml,
  isProduction,
  sendEmail,
} from "@/lib/notify";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "Запуск" campaign requests and media kit requests are delivered by email. */
export async function sendLeadRequest(input: {
  name: string;
  email: string;
  site: string;
  goal?: string;
  kind?: "media-kit";
}): Promise<{ ok: boolean; error?: string }> {
  const name = String(input.name ?? "").trim();
  const email = String(input.email ?? "").trim();
  const site = String(input.site ?? "").trim();
  const goal = String(input.goal ?? "");

  if (!name || name.length > 120) return { ok: false, error: "Укажите имя" };
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return { ok: false, error: "Проверьте почту" };
  }
  if (site.length > 300) return { ok: false, error: "Слишком длинный адрес сайта" };
  if (input.kind !== "media-kit" && !(LEAD_GOALS as readonly string[]).includes(goal)) {
    return { ok: false, error: "Выберите цель" };
  }

  const rows: [string, string][] = [
    ["Тип заявки", input.kind === "media-kit" ? "Запрос медиа кита" : "Запуск кампании"],
    ["Имя", clean(name, 120)],
    ["Почта", clean(email, 200)],
    ["Сайт", clean(site, 300) || "—"],
    ...(input.kind === "media-kit" ? [] : ([["Задача", clean(goal, 100)]] as [string, string][])),
  ];

  if (!emailConfigured()) {
    if (isProduction()) {
      console.error("[lead] RESEND_API_KEY is not set, lead was not delivered");
      return { ok: false, error: "Не получилось отправить. Попробуйте ещё раз." };
    }
    console.warn("[lead] RESEND_API_KEY is not set, lead logged only:", rows);
    return { ok: true };
  }

  const sent = await sendEmail({
    subject: `Новая заявка с сайта: ${rows[0][1]}`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
    html: `<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows
      .map(
        ([k, v]) =>
          `<tr><td style="color:#666">${escapeHtml(k)}</td><td><b>${escapeHtml(v)}</b></td></tr>`,
      )
      .join("")}</table>`,
    replyTo: email,
  });

  return sent
    ? { ok: true }
    : { ok: false, error: "Не получилось отправить. Попробуйте ещё раз." };
}
