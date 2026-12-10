import { after } from "next/server";

import { emailNotifier } from "@/lib/notifiers/email";
import { vkNotifier } from "@/lib/notifiers/vk";
import type {
  LeadNotification,
  Notifier,
  VisitorInfo,
} from "@/lib/notifiers/types";

export type { LeadNotification, Notifier, VisitorInfo } from "@/lib/notifiers/types";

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

/**
 * Delivery channels. VK is the manager chat; email is a copy to the fallback
 * mailbox. To add another messenger (MAX, Yandex Messenger), implement
 * `Notifier` in src/lib/notifiers and append it here: callers do not change.
 */
const notifiers: readonly Notifier[] = [vkNotifier, emailNotifier];

export const deliveryConfigured = () => notifiers.some((n) => n.isConfigured());

async function runAll(
  kind: string,
  job: (notifier: Notifier) => Promise<void>,
): Promise<void> {
  const active = notifiers.filter((n) => n.isConfigured());
  const results = await Promise.allSettled(active.map(job));
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`[notify] ${kind} via ${active[index].name} failed:`, result.reason);
    }
  });
}

export const deliverLead = (lead: LeadNotification) =>
  runAll("lead", (n) => n.sendLead(lead));

export const deliverSupportMessage = (
  sessionId: string,
  text: string,
  info: VisitorInfo,
) => runAll("support message", (n) => n.sendSupportMessage(sessionId, text, info));

/** Runs delivery after the response is sent, so slow channels never delay the visitor. */
function inBackground(task: () => Promise<void>) {
  try {
    after(task);
  } catch {
    void task();
  }
}

export const scheduleLead = (lead: LeadNotification) =>
  inBackground(() => deliverLead(lead));

export const scheduleSupportMessage = (
  sessionId: string,
  text: string,
  info: VisitorInfo,
) => inBackground(() => deliverSupportMessage(sessionId, text, info));
