import { headers } from "next/headers";

/** Page the form was submitted from, plus its utm_* params, taken from the Referer header. */
export async function getRequestContext(): Promise<{
  pageUrl: string;
  utm: Record<string, string>;
}> {
  const referer = (await headers()).get("referer") ?? "";
  const utm: Record<string, string> = {};
  try {
    const url = new URL(referer);
    for (const [key, value] of [...url.searchParams].slice(0, 20)) {
      if (/^utm_[a-z_]{1,20}$/.test(key)) utm[key] = value.slice(0, 120);
    }
    return { pageUrl: url.href.slice(0, 500), utm };
  } catch {
    return { pageUrl: "", utm };
  }
}
