import { randomInt } from "node:crypto";

import { formatLeadText, formatSupportText } from "./format";
import type { LeadNotification, Notifier, VisitorInfo } from "./types";

const VK_API_URL = "https://api.vk.com/method/messages.send";
const VK_API_VERSION = "5.199";
const REQUEST_TIMEOUT_MS = 5000;
const MAX_MESSAGE_LENGTH = 4000;

type VkSendResponse = {
  response?: number;
  error?: { error_code?: number; error_msg?: string };
};

/** random_id must be a unique int32 per message, otherwise VK drops it as a duplicate. */
const randomId = () => randomInt(1, 2_147_483_647);

async function sendToConversation(text: string): Promise<void> {
  const token = process.env.VK_ACCESS_TOKEN;
  const peerId = process.env.VK_PEER_ID;
  if (!token || !peerId) throw new Error("VK_ACCESS_TOKEN or VK_PEER_ID is not set");

  const res = await fetch(VK_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      peer_id: peerId,
      random_id: String(randomId()),
      message: text.slice(0, MAX_MESSAGE_LENGTH),
      dont_parse_links: "1",
      v: VK_API_VERSION,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });

  const data = (await res.json().catch(() => null)) as VkSendResponse | null;
  if (!res.ok || !data || data.error || typeof data.response !== "number") {
    throw new Error(
      `VK messages.send failed: HTTP ${res.status}${
        data?.error ? `, code ${data.error.error_code}: ${data.error.error_msg}` : ""
      }`,
    );
  }
}

export const vkNotifier: Notifier = {
  name: "vk",

  isConfigured: () => Boolean(process.env.VK_ACCESS_TOKEN && process.env.VK_PEER_ID),

  sendLead: (lead: LeadNotification) => sendToConversation(formatLeadText(lead)),

  sendSupportMessage: (sessionId: string, text: string, info: VisitorInfo) =>
    sendToConversation(formatSupportText(sessionId, text, info)),
};
