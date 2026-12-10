import nodemailer, { type Transporter } from "nodemailer";

import { formatLeadText, formatSupportText } from "./format";
import type { LeadNotification, Notifier, VisitorInfo } from "./types";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const isConfigured = () => Boolean(process.env.SMTP_HOST && process.env.MAIL_TO);

let transport: Transporter | null = null;

function getTransport() {
  if (transport) return transport;
  const port = Number.parseInt(process.env.SMTP_PORT ?? "587", 10) || 587;
  const user = process.env.SMTP_USER;
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: user ? { user, pass: process.env.SMTP_PASS ?? "" } : undefined,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
  });
  return transport;
}

async function sendMail(subject: string, text: string, replyTo?: string) {
  await getTransport().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: process.env.MAIL_TO,
    subject,
    text,
    html: `<pre style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(text)}</pre>`,
    ...(replyTo ? { replyTo } : {}),
  });
}

/** Fallback channel: a copy of every lead and chat message by SMTP. Skipped when SMTP is not configured. */
export const emailNotifier: Notifier = {
  name: "email",

  isConfigured,

  sendLead: (lead: LeadNotification) =>
    sendMail(
      `Новая заявка с сайта: ${lead.rows[0]?.[1] ?? ""}`.trim(),
      formatLeadText(lead),
      lead.replyTo,
    ),

  sendSupportMessage: (sessionId: string, text: string, info: VisitorInfo) =>
    sendMail(
      `Сообщение из чата ${sessionId.slice(0, 6)}`,
      formatSupportText(sessionId, text, info),
    ),
};
