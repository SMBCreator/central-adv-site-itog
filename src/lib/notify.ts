export const clean = (value: unknown, max: number) =>
  String(value ?? "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const isProduction = () => process.env.NODE_ENV === "production";

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY);

export const telegramConfigured = () =>
  Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);

/** Sends through Resend. Recipient and sender come from .env. */
export async function sendEmail(input: {
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.LEADS_EMAIL_FROM || "Central ADV <onboarding@resend.dev>",
      to: [process.env.LEADS_EMAIL_TO || "info@central-adv.com"],
      subject: input.subject,
      html: input.html,
      text: input.text,
      ...(input.replyTo ? { reply_to: input.replyTo } : {}),
    }),
  });
  return res.ok;
}

/** Sends plain text to the manager chat and returns Telegram's message_id. */
export async function sendTelegramMessage(
  text: string,
): Promise<{ ok: boolean; messageId?: number }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false };

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: text.slice(0, 4000),
      disable_web_page_preview: true,
    }),
  });
  if (!res.ok) return { ok: false };
  const data = (await res.json().catch(() => null)) as {
    result?: { message_id?: number };
  } | null;
  return { ok: true, messageId: data?.result?.message_id };
}

/** Sends plain text to the manager chat through the Telegram Bot API. */
export async function sendTelegram(text: string): Promise<boolean> {
  return (await sendTelegramMessage(text)).ok;
}
