/**
 * Converts the legacy article markdown subset (## / ###, paragraphs, lists,
 * tables, > quotes, **bold**, [links](url)) into a Lexical editor state.
 */

type LexNode = { type: string; version: number; [key: string]: unknown };

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
const BASE = { direction: "ltr", format: "", indent: 0, version: 1 } as const;

const textNode = (text: string, bold = false): LexNode => ({
  type: "text",
  text,
  format: bold ? 1 : 0,
  detail: 0,
  mode: "normal",
  style: "",
  version: 1,
});

function inlineNodes(source: string): LexNode[] {
  const nodes: LexNode[] = [];
  for (const part of source.split(INLINE)) {
    if (!part) continue;
    if (part.startsWith("**") && part.endsWith("**")) {
      nodes.push(textNode(part.slice(2, -2), true));
      continue;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      nodes.push({
        type: "link",
        children: [textNode(link[1])],
        ...BASE,
        version: 3,
        fields: { linkType: "custom", newTab: true, url: link[2] },
      });
      continue;
    }
    nodes.push(textNode(part));
  }
  return nodes;
}

const paragraph = (source: string): LexNode => ({
  type: "paragraph",
  children: inlineNodes(source),
  ...BASE,
  textFormat: 0,
  textStyle: "",
});

const list = (ordered: boolean, items: string[]): LexNode => ({
  type: "list",
  listType: ordered ? "number" : "bullet",
  tag: ordered ? "ol" : "ul",
  start: 1,
  children: items.map((item, index) => ({
    type: "listitem",
    value: index + 1,
    children: inlineNodes(item),
    ...BASE,
  })),
  ...BASE,
});

const tableCell = (source: string, header: boolean): LexNode => ({
  type: "tablecell",
  headerState: header ? 1 : 0,
  colSpan: 1,
  rowSpan: 1,
  backgroundColor: null,
  children: [paragraph(source)],
  ...BASE,
});

const table = (head: string[], rows: string[][]): LexNode => ({
  type: "table",
  children: [
    {
      type: "tablerow",
      children: head.map((cell) => tableCell(cell, true)),
      ...BASE,
    },
    ...rows.map((row) => ({
      type: "tablerow",
      children: row.map((cell) => tableCell(cell, false)),
      ...BASE,
    })),
  ],
  ...BASE,
});

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());

export function markdownToLexical(source: string) {
  const lines = source.split("\n");
  const children: LexNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
    } else if (line.startsWith("### ") || line.startsWith("## ")) {
      const h3 = line.startsWith("### ");
      children.push({
        type: "heading",
        tag: h3 ? "h3" : "h2",
        children: inlineNodes(line.slice(h3 ? 4 : 3)),
        ...BASE,
      });
      index += 1;
    } else if (line.startsWith("> ")) {
      children.push({
        type: "quote",
        children: inlineNodes(line.slice(2)),
        ...BASE,
      });
      index += 1;
    } else if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (index < lines.length && lines[index].startsWith("|")) {
        rows.push(splitRow(lines[index]));
        index += 1;
      }
      const [head, , ...body] = rows;
      children.push(table(head, body));
    } else if (/^- /.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^- /.test(lines[index])) {
        items.push(lines[index].slice(2));
        index += 1;
      }
      children.push(list(false, items));
    } else if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+\.\s/, ""));
        index += 1;
      }
      children.push(list(true, items));
    } else {
      children.push(paragraph(line));
      index += 1;
    }
  }

  return { root: { type: "root", children, ...BASE } };
}
