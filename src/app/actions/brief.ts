"use server";

import { hasContact } from "@/lib/chat-flow.config";
import {
  clean,
  deliveryConfigured,
  isProduction,
  scheduleLead,
} from "@/lib/notify";
import { getRequestContext } from "@/lib/request-context";

export type BriefInput = {
  category: string;
  goal: string;
  geo: string;
  budget_range: string;
  contact: string;
  consent: boolean;
  consent_text_version: string;
  source: "hero_chat" | "popup_chat";
};

const MAX_ANSWER = 500;
const WEBSITE_RE =
  /^(https?:\/\/)?([a-zа-яё0-9-]+\.)+[a-zа-яё]{2,}(\/\S*)?$/i;

/** Splits "site.ru, @tg" into a website and the remaining contact details. */
function splitContact(raw: string) {
  const tokens = raw.split(/[\s,;]+/).filter(Boolean);
  const website = tokens.find((t) => !t.includes("@") && WEBSITE_RE.test(t)) ?? "";
  const contact = tokens.filter((t) => t !== website).join(" ");
  return { website, contact: contact || raw };
}

export async function sendBriefRequest(
  input: BriefInput,
): Promise<{ ok: boolean; error?: string }> {
  if (input?.consent !== true) {
    return { ok: false, error: "Нужно согласие на обработку данных" };
  }

  const answers = {
    category: clean(input.category, MAX_ANSWER),
    goal: clean(input.goal, MAX_ANSWER),
    geo: clean(input.geo, MAX_ANSWER),
    budget_range: clean(input.budget_range, MAX_ANSWER),
    contactRaw: clean(input.contact, MAX_ANSWER),
  };

  if (!answers.category || !answers.goal || !answers.geo || !answers.budget_range) {
    return { ok: false, error: "Заявка заполнена не полностью" };
  }
  if (!hasContact(answers.contactRaw)) {
    return {
      ok: false,
      error: "Укажите хотя бы один способ связи: email, Telegram или телефон",
    };
  }

  const { website, contact } = splitContact(answers.contactRaw);
  const consentAt = new Date().toISOString();
  const source = input.source === "popup_chat" ? "popup_chat" : "hero_chat";
  const version = clean(input.consent_text_version, 40);

  const rows: [string, string][] = [
    ["Категория", answers.category],
    ["Цель", answers.goal],
    ["Гео", answers.geo],
    ["Бюджет", answers.budget_range],
    ["Контакт", contact],
    ["Сайт", website || "—"],
    ["Согласие на обработку", `да, ${consentAt} (версия текста: ${version})`],
    ["Источник", source],
  ];

  if (!deliveryConfigured()) {
    if (isProduction()) {
      console.error("[brief] no delivery channel is configured, lead was not delivered");
      return { ok: false, error: "Не получилось отправить" };
    }
    console.warn("[brief] no delivery channel is configured, lead logged only:", rows);
    return { ok: true };
  }

  const context = await getRequestContext();
  scheduleLead({ rows, createdAt: new Date(), ...context });
  return { ok: true };
}
