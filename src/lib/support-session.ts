import { randomInt } from "node:crypto";

export const SESSION_ID_RE = /^[a-z0-9]{8,12}$/;

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

/** Length of the session id prefix shown to managers as #s_XXXXXX. */
export const SESSION_TAG_LENGTH = 6;

/** Matches the tag in a manager chat message and captures the id prefix. */
export const SESSION_TAG_RE = /#s_([a-z0-9]{6})(?![a-z0-9])/i;

/** 12 chars from a CSPRNG: unpredictable; its first 6 chars are the manager-facing tag. */
export const newSessionId = () =>
  Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export const sessionTag = (sessionId: string) =>
  `#s_${sessionId.slice(0, SESSION_TAG_LENGTH)}`;
