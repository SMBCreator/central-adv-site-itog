import { Check } from "lucide-react";

import type { CaseBlock } from "@/lib/cases";
import { cn } from "@/lib/utils";

export function CaseBlocks({
  blocks,
  className,
  bulletStyle = "check",
}: {
  blocks: CaseBlock[];
  className?: string;
  bulletStyle?: "check" | "dot";
}) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {blocks.map((block, index) => {
        if (block.type === "p" || block.type === "strong") {
          return (
            <p
              key={index}
              className="font-medeo text-foreground/85 text-base leading-relaxed text-pretty sm:text-[17px]"
            >
              {block.text}
            </p>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="flex flex-col gap-3">
              {block.items.map((item) => (
                <li
                  key={item}
                  className="font-medeo text-foreground/85 flex gap-3 text-base leading-relaxed text-pretty sm:text-[17px]"
                >
                  {bulletStyle === "check" ? (
                    <span className="bg-primary/10 text-primary mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                      <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className="bg-primary mt-2.5 size-1.5 shrink-0 rounded-full"
                    />
                  )}
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        return <CaseTable key={index} head={block.head} rows={block.rows} />;
      })}
    </div>
  );
}

export function CaseTable({
  head,
  rows,
}: {
  head: string[];
  rows: string[][];
}) {
  return (
    <div className="border-border overflow-x-auto rounded-2xl border">
      <table className="w-full min-w-[520px] border-collapse text-left text-[15px]">
        <thead className="bg-accent">
          <tr>
            {head.map((cell) => (
              <th
                key={cell}
                scope="col"
                className="font-ui text-muted-foreground px-5 py-3 text-[12px] font-normal tracking-[0.08em] uppercase"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, i) => (
                <td
                  key={i}
                  className={cn(
                    "px-5 py-4 align-top",
                    i === 0 && "text-foreground font-medium",
                    i === 1 && "font-display text-primary text-lg whitespace-nowrap",
                    i > 1 && "text-muted-foreground",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
