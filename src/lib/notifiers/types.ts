export type LeadNotification = {
  /** Form fields as [label, value] pairs. */
  rows: [string, string][];
  pageUrl?: string;
  utm?: Record<string, string>;
  /** Visitor email, used as Reply-To in the email copy. */
  replyTo?: string;
  createdAt: Date;
};

export type VisitorInfo = {
  name?: string | null;
  contact?: string | null;
  pageUrl?: string | null;
  topic?: string;
  utm?: Record<string, string>;
  /** First message of a chat session: the manager hint is added to it. */
  isFirstMessage: boolean;
};

/** A delivery channel. Methods throw on failure; the dispatcher logs it. */
export interface Notifier {
  readonly name: string;
  isConfigured(): boolean;
  sendLead(lead: LeadNotification): Promise<void>;
  sendSupportMessage(
    sessionId: string,
    text: string,
    visitorInfo: VisitorInfo,
  ): Promise<void>;
}
