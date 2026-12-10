"use server";

import { LEAD_GOALS } from "@/lib/lead-goals";
import {
  clean,
  deliveryConfigured,
  isProduction,
  scheduleLead,
} from "@/lib/notify";
import { getRequestContext } from "@/lib/request-context";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "Запуск" campaign requests and media kit requests go to the VK manager chat (email copy). */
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

  if (!deliveryConfigured()) {
    if (isProduction()) {
      console.error("[lead] no delivery channel is configured, lead was not delivered");
      return { ok: false, error: "Не получилось отправить. Попробуйте ещё раз." };
    }
    console.warn("[lead] no delivery channel is configured, lead logged only:", rows);
    return { ok: true };
  }

  const context = await getRequestContext();
  scheduleLead({ rows, replyTo: email, createdAt: new Date(), ...context });
  return { ok: true };
}
