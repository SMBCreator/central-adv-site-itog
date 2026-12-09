import type { Field } from "payload";

const TRANSLIT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
  и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh",
  щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .split("")
    .map((char) => TRANSLIT[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}

/**
 * Unique URL slug. Filled automatically from `source` when empty,
 * but can be edited by hand; manual values are normalised to latin/dashes.
 */
export const slugField = (source: string): Field => ({
  name: "slug",
  label: "Слаг (URL)",
  type: "text",
  required: true,
  unique: true,
  index: true,
  admin: {
    position: "sidebar",
    description:
      "Часть адреса страницы. Если оставить пустым, возьмётся из заголовка. Можно изменить вручную.",
  },
  hooks: {
    beforeValidate: [
      ({ value, siblingData }) => {
        const manual = typeof value === "string" ? value.trim() : "";
        const raw = manual || String(siblingData?.[source] ?? "");
        const slug = slugify(raw);
        return slug || value;
      },
    ],
  },
});
