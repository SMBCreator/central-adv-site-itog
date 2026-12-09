import { Fragment, type ReactNode } from "react";

import {
  inlineToText,
  lexicalToBlocks,
  type Inline,
  type LexState,
} from "@/lib/richtext";
import { cn } from "@/lib/utils";

function renderInline(parts: Inline[]): ReactNode[] {
  return parts.map((part, index) => {
    let node: ReactNode = part.text;
    if (part.bold) {
      node = (
        <strong className="text-foreground font-semibold">{node}</strong>
      );
    }
    if (part.href) {
      node = (
        <a
          href={part.href}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-foreground decoration-foreground/30 hover:decoration-foreground underline underline-offset-4 transition-colors"
        >
          {node}
        </a>
      );
    }
    return <Fragment key={index}>{node}</Fragment>;
  });
}

export function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-zа-яё0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "");
}

export function BlogMarkdown({
  content,
  className,
}: {
  content: LexState;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      {lexicalToBlocks(content).map((block, index) => {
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
                {renderInline(block.inline)}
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
                          {inlineToText(cell)}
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
                {renderInline(block.inline)}
              </p>
            );
        }
      })}
    </div>
  );
}
