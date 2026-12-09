export interface KktuItem {
  code: string;
  level1: { code: string; name: string };
  level2: { code: string; name: string };
  name: string;
}

export function normalize(text: string): string {
  return text.toLowerCase().replace(/ё/g, "е").trim();
}

export function searchKktu(query: string, items: KktuItem[], limit = 50): KktuItem[] {
  const q = normalize(query);
  if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);
  const scored: { item: KktuItem; score: number }[] = [];
  for (const item of items) {
    const name = normalize(item.name);
    const hay = `${name} ${normalize(item.level2.name)} ${normalize(item.level1.name)}`;
    let score = -1;
    if (item.code === q) score = 0;
    else if (/^[\d.]+$/.test(q) && item.code.startsWith(q)) score = 1;
    else if (name === q) score = 0;
    else if (name.startsWith(q)) score = 2;
    else if (name.includes(q)) score = 3;
    else if (words.every((w) => hay.includes(w))) score = 4;
    if (score >= 0) scored.push({ item, score });
  }
  scored.sort(
    (a, b) =>
      a.score - b.score ||
      a.item.code.localeCompare(b.item.code, "ru", { numeric: true }),
  );
  return scored.slice(0, limit).map((s) => s.item);
}

export interface KktuSection {
  code: string;
  name: string;
  slug: string;
  items: KktuItem[];
}

export function groupSections(items: KktuItem[]): KktuSection[] {
  const map = new Map<string, KktuSection>();
  for (const item of items) {
    const key = item.level1.code;
    if (!map.has(key)) {
      map.set(key, {
        code: key,
        name: item.level1.name,
        slug: `section-${key}`,
        items: [],
      });
    }
    map.get(key)!.items.push(item);
  }
  return [...map.values()].sort((a, b) => Number(a.code) - Number(b.code));
}
