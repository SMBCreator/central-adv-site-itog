"use client";

import { useEffect, useMemo, useState } from "react";

import { Search } from "lucide-react";

import { CopyButton, Notice } from "@/components/tools/fields";
import { Input } from "@/components/ui/input";
import { searchKktu, type KktuItem } from "@/lib/tools/calc/kktu";

export function KktuSearch({ items }: { items: KktuItem[] }) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(query), 150);
    return () => window.clearTimeout(t);
  }, [query]);

  const results = useMemo(() => searchKktu(debounced, items), [debounced, items]);

  return (
    <div className="border-border bg-card flex flex-col gap-5 rounded-3xl border p-5 sm:p-8">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="kktu-q" className="font-ui text-muted-foreground text-[13px]">
          Код или название категории
        </label>
        <div className="relative">
          <Search aria-hidden className="text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
          <Input
            id="kktu-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Например: чай, 17.3.4, банковские услуги"
            autoComplete="off"
            className="h-12 rounded-xl pl-10 text-base md:text-base"
          />
        </div>
      </div>

      <div aria-live="polite" className="text-muted-foreground text-[13px]">
        {debounced.trim() === ""
          ? `В каталоге ${items.length} категорий 3-го уровня`
          : `Найдено: ${results.length}${results.length === 50 ? "+" : ""}`}
      </div>

      {debounced.trim() !== "" && results.length === 0 ? (
        <Notice>
          Ничего не найдено. Попробуйте другое слово или часть кода. Если подходящей категории нет, выбирают «Прочие товары и услуги» (30.15.1) с описанием объекта.
        </Notice>
      ) : null}

      {results.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {results.map((item) => (
            <li
              key={item.code}
              className="border-border bg-background flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex min-w-0 flex-col gap-1.5">
                <span className="font-display text-2xl leading-none tabular-nums text-[#2a5bff]">
                  {item.code}
                </span>
                <span className="text-[16px] leading-snug text-pretty">{item.name}</span>
                <span className="text-muted-foreground text-[13px] leading-snug text-pretty">
                  {item.level1.name} → {item.level2.name}
                </span>
              </div>
              <CopyButton text={item.code} label="Копировать код" />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
