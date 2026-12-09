import config from "@payload-config";
import { getPayload } from "payload";

export const getPayloadClient = () => getPayload({ config });

export type Loaded<T> = { ok: true; data: T } | { ok: false };

/**
 * Runs a content query and never throws: failures are written to the server log
 * and returned as `{ ok: false }` so pages can render an error message instead of crashing.
 */
export async function tryLoad<T>(
  label: string,
  load: () => Promise<T>,
): Promise<Loaded<T>> {
  try {
    return { ok: true, data: await load() };
  } catch (error) {
    console.error(`[payload] ${label} failed:`, error);
    return { ok: false };
  }
}
