import { transliterate } from "./translit";

export interface UtmValues {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
}

export interface UtmOptions {
  transliterate: boolean;
  lowercase: boolean;
}

const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const MACRO = /(\{\{[^{}]+\}\}|\{[^{}]+\})/;

function encodeValue(raw: string, opts: UtmOptions): string {
  return raw
    .trim()
    .split(MACRO)
    .map((part) => {
      if (MACRO.test(part) && part.startsWith("{")) return part;
      let v = part.replace(/\s+/g, "_");
      if (opts.transliterate) v = transliterate(v);
      if (opts.lowercase) v = v.toLowerCase();
      return encodeURIComponent(v);
    })
    .join("");
}

export interface UtmResult {
  url: string | null;
  params: string;
  error: string | null;
  warnings: string[];
}

export function buildUtm(rawUrl: string, values: UtmValues, opts: UtmOptions): UtmResult {
  const warnings: string[] = [];
  const params = KEYS.filter((k) => values[k].trim() !== "")
    .map((k) => `${k}=${encodeValue(values[k], opts)}`)
    .join("&");

  for (const k of ["utm_source", "utm_medium", "utm_campaign"] as const) {
    if (!values[k].trim()) warnings.push(`Не заполнено обязательное поле ${k}.`);
  }
  for (const k of KEYS) {
    const v = values[k];
    if (/\s/.test(v.trim())) warnings.push(`В ${k} есть пробелы: они заменятся на «_».`);
    if (/[A-ZА-ЯЁ]/.test(v.replace(MACRO, "")) && !opts.lowercase)
      warnings.push(`В ${k} есть заглавные буквы: в отчётах «Test» и «test» будут разными метками.`);
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) return { url: null, params, error: null, warnings };
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return { url: null, params, error: "Не удалось разобрать адрес страницы. Проверьте ссылку.", warnings };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { url: null, params, error: "Поддерживаются только ссылки http и https.", warnings };
  }

  const hash = parsed.hash;
  const existing = parsed.search
    .replace(/^\?/, "")
    .split("&")
    .filter(Boolean)
    .filter((pair) => {
      const key = pair.split("=")[0];
      const isUtm = (KEYS as readonly string[]).includes(key) && values[key as keyof UtmValues].trim() !== "";
      if (isUtm) warnings.push(`Существующий параметр ${key} в ссылке будет перезаписан.`);
      return !isUtm;
    });
  const base = `${parsed.origin}${parsed.pathname}`;
  const query = [...existing, params].filter(Boolean).join("&");
  const url = `${base}${query ? `?${query}` : ""}${hash}`;
  if (url.length > 2000) warnings.push("Ссылка длиннее 2000 символов: некоторые площадки её обрежут.");
  return { url, params, error: null, warnings };
}
