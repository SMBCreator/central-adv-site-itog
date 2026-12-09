/**
 * Minimal reader for the Lexical JSON stored by Payload.
 * It converts the editor state into the block structure used by the article
 * template, so the public markup stays independent of the editor.
 */

export type LexNode = {
  type: string;
  children?: LexNode[];
  [key: string]: unknown;
};

export type LexState = {
  root: { children?: LexNode[]; [key: string]: unknown };
  [key: string]: unknown;
};

export type Inline = { text: string; bold?: boolean; href?: string };

export type RichBlock =
  | { type: "h2" | "h3"; text: string }
  | { type: "p" | "quote"; inline: Inline[] }
  | { type: "ul" | "ol"; items: Inline[][] }
  | { type: "table"; head: Inline[][]; rows: Inline[][][] };

const BOLD_FORMAT = 1;
const SAFE_HREF = /^(https?:\/\/|mailto:|tel:|\/|#)/i;

function inlineFromNode(node: LexNode, out: Inline[], href?: string) {
  if (node.type === "text") {
    const text = String(node.text ?? "");
    if (!text) return;
    const format = typeof node.format === "number" ? node.format : 0;
    out.push({ text, bold: (format & BOLD_FORMAT) !== 0 || undefined, href });
    return;
  }
  if (node.type === "linebreak") {
    out.push({ text: " ", href });
    return;
  }
  if (node.type === "link" || node.type === "autolink") {
    const fields = (node.fields ?? {}) as { url?: string };
    const url = typeof fields.url === "string" ? fields.url : undefined;
    const safe = url && SAFE_HREF.test(url) ? url : undefined;
    for (const child of node.children ?? []) inlineFromNode(child, out, safe);
    return;
  }
  for (const child of node.children ?? []) inlineFromNode(child, out, href);
}

function inlineOf(nodes: LexNode[] | undefined): Inline[] {
  const out: Inline[] = [];
  for (const node of nodes ?? []) {
    if (node.type === "list") continue;
    inlineFromNode(node, out);
  }
  return out;
}

export const inlineToText = (inline: Inline[]) =>
  inline.map((part) => part.text).join("");

const isBlank = (inline: Inline[]) => inlineToText(inline).trim() === "";

function cellInline(cell: LexNode): Inline[] {
  const out: Inline[] = [];
  for (const paragraph of cell.children ?? []) {
    const part = inlineOf(paragraph.children);
    if (part.length === 0) continue;
    if (out.length > 0) out.push({ text: " " });
    out.push(...part);
  }
  return out;
}

export function lexicalToBlocks(state: LexState | null | undefined): RichBlock[] {
  const blocks: RichBlock[] = [];

  for (const node of state?.root?.children ?? []) {
    switch (node.type) {
      case "heading": {
        const text = inlineToText(inlineOf(node.children)).trim();
        if (!text) break;
        blocks.push({
          type: node.tag === "h1" || node.tag === "h2" ? "h2" : "h3",
          text,
        });
        break;
      }
      case "quote": {
        const inline = inlineOf(node.children);
        if (!isBlank(inline)) blocks.push({ type: "quote", inline });
        break;
      }
      case "list": {
        const items = (node.children ?? [])
          .map((item) => inlineOf(item.children))
          .filter((item) => !isBlank(item));
        if (items.length > 0) {
          blocks.push({
            type: node.listType === "number" ? "ol" : "ul",
            items,
          });
        }
        break;
      }
      case "table": {
        const rows = (node.children ?? []).map((row) =>
          (row.children ?? []).map(cellInline),
        );
        const [head, ...body] = rows;
        if (head) blocks.push({ type: "table", head, rows: body });
        break;
      }
      case "paragraph": {
        const inline = inlineOf(node.children);
        if (!isBlank(inline)) blocks.push({ type: "p", inline });
        break;
      }
      default:
        break;
    }
  }

  return blocks;
}
