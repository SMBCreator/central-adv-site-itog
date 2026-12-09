import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="text-foreground font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return (
        <a
          key={index}
          href={link[2]}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-foreground decoration-foreground/30 hover:decoration-foreground underline underline-offset-4 transition-colors"
        >
          {link[1]}
        </a>
      );
    }
    return part;
  });
}

export function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-zа-яё0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "");
}

type Block =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] };

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());

function parse(source: string): Block[] {
  const lines = source.split("\n");
  const blocks: Block[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", text: line.slice(4) });
      index += 1;
    } else if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3) });
      index += 1;
    } else if (line.startsWith("> ")) {
      blocks.push({ type: "quote", text: line.slice(2) });
      index += 1;
    } else if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (index < lines.length && lines[index].startsWith("|")) {
        rows.push(splitRow(lines[index]));
        index += 1;
      }
      const [head, , ...body] = rows;
      blocks.push({ type: "table", head, rows: body });
    } else if (/^- /.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^- /.test(lines[index])) {
        items.push(lines[index].slice(2));
        index += 1;
      }
      blocks.push({ type: "ul", items });
    } else if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+\.\s/, ""));
        index += 1;
      }
      blocks.push({ type: "ol", items });
    } else {
      blocks.push({ type: "p", text: line });
      index += 1;
    }
  }
  return blocks;
}

export function BlogMarkdown({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      {parse(source).map((block, index) => {
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={index}
                id={slugifyHeading(block.text)}
                className="mt-12 mb-4 scroll-mt-28 text-2xl leading-[1.1] text-balance first:mt-0 sm:text-3xl"
              >
                {block.text}
              </h2>
            );
          case "h3":
            return (
              <h3
                key={index}
                className="mt-8 mb-3 text-xl leading-tight text-balance sm:text-2xl"
              >
                {block.text}
              </h3>
            );
          case "quote":
            return (
              <blockquote
                key={index}
                className="border-foreground/70 bg-accent text-foreground/90 my-6 rounded-r-2xl border-l-2 p-5 text-base leading-relaxed text-pretty"
              >
                {renderInline(block.text)}
              </blockquote>
            );
          case "ul":
            return (
              <ul key={index} className="my-3 flex flex-col gap-3">
                {block.items.map((item, i) => (
                  <li
                    key={i}
                    className="text-foreground/85 flex gap-3 text-base leading-[1.7] text-pretty sm:text-[17px]"
                  >
                    <span
                      aria-hidden
                      className="bg-foreground/50 mt-[0.8em] size-1.5 shrink-0 rounded-full"
                    />
                    <span>{renderInline(item)}</span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={index} className="my-3 flex flex-col gap-3">
                {block.items.map((item, i) => (
                  <li
                    key={i}
                    className="text-foreground/85 flex gap-3 text-base leading-[1.7] text-pretty sm:text-[17px]"
                  >
                    <span
                      aria-hidden
                      className="font-ui text-muted-foreground w-6 shrink-0 pt-[0.2em] text-[13px]"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{renderInline(item)}</span>
                  </li>
                ))}
              </ol>
            );
          case "table":
            return (
              <div
                key={index}
                role="region"
                tabIndex={0}
                aria-label="Таблица"
                className="border-border focus-visible:ring-ring my-6 overflow-x-auto rounded-2xl border outline-none focus-visible:ring-2"
              >
                <table className="w-full min-w-[34rem] border-collapse text-left text-[15px]">
                  <thead>
                    <tr className="bg-accent">
                      {block.head.map((cell, i) => (
                        <th
                          key={i}
                          scope="col"
                          className="font-ui text-muted-foreground px-4 py-3 text-[12px] font-normal"
                        >
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r} className="border-border border-t align-top">
                        {row.map((cell, c) => (
                          <td
                            key={c}
                            className={cn(
                              "px-4 py-3 leading-snug",
                              c === 0
                                ? "text-foreground font-medium"
                                : "text-foreground/80",
                            )}
                          >
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return (
              <p
                key={index}
                className="text-foreground/85 my-3 text-base leading-[1.75] text-pretty sm:text-[17px]"
              >
                {renderInline(block.text)}
              </p>
            );
        }
      })}
    </div>
  );
}
