import { randomInt } from "node:crypto";

export const SESSION_ID_RE = /^[a-z0-9]{8,12}$/;

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

/** 12 chars from a CSPRNG: unpredictable, and short enough to be a Telegram #tag. */
export const newSessionId = () =>
  Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
