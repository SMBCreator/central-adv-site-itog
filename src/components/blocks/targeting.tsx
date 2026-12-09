"use client";

import { useState } from "react";

import { Pipeline } from "@/components/blocks/pipeline";
import { DashedLine } from "@/components/dashed-line";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const items = [
  { id: "geo", label: "Гео и Супер-Гео", hint: "Радиусы до 500 м" },
  { id: "interests", label: "Интересы и поведение", hint: "История взаимодействий" },
  { id: "context", label: "Контекст страницы", hint: "Тематика контента" },
  { id: "lookalike", label: "Look-alike", hint: "CRM или пиксель" },
  { id: "cross", label: "Cross-device", hint: "Частота на человека" },
  { id: "weather", label: "Погода и время", hint: "Триггеры прогноза" },
  { id: "dayparts", label: "Дневные части", hint: "Часы активности" },
  { id: "dmp", label: "Сегменты DMP", hint: "Сторонние данные" },
  { id: "lists", label: "White / Black lists", hint: "Площадки и приложения" },
  { id: "retargeting", label: "Ретаргетинг", hint: "Окна и частота" },
];

export const Targeting = () => {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(items.map((item) => [item.id, true])),
  );
  const count = Object.values(enabled).filter(Boolean).length;

  return (
    <section id="targeting" className="pb-28 lg:pb-32">
      <div className="container">
        <div className="mx-auto grid max-w-4xl items-center gap-3 md:gap-0 lg:grid-cols-2">
          <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
            Множество условий подбора аудитории
          </h2>
          <p className="text-muted-foreground leading-snug">
            Условия комбинируются внутри одной кампании. Итоговый отбор делает
            модель.
          </p>
        </div>

        <Card className="font-ui mt-8 overflow-hidden rounded-3xl md:mt-12 lg:mt-20">
          <div className="flex items-center justify-between gap-4 px-6 py-5 md:px-8">
            <span className="text-muted-foreground font-mono text-sm font-medium tracking-wide uppercase">
              Таргетинг
            </span>
            <p
              className="flex items-baseline gap-2 text-sm"
              aria-live="polite"
            >
              <span className="font-pixel text-2xl">
                {count}
                <span className="text-muted-foreground"> / {items.length}</span>
              </span>
              <span className="text-muted-foreground">условий включено</span>
            </p>
          </div>
          <DashedLine />

          <ul
            className="grid sm:grid-cols-2"
            aria-label="Условия таргетинга"
          >
            {items.map((item, i) => {
              const on = enabled[item.id];
              const id = `targeting-${item.id}`;
              const isLastRow = i >= items.length - 2;
              return (
                <li
                  key={item.id}
                  className={cn(
                    "relative transition-colors",
                    !on && "bg-muted/50",
                  )}
                >
                  <label
                    htmlFor={id}
                    className="flex cursor-pointer items-center justify-between gap-4 px-6 py-5 md:px-8"
                  >
                    <span className="flex min-w-0 flex-col gap-1">
                      <span
                        className={cn(
                          "font-display font-semibold tracking-tight transition-colors",
                          !on && "text-muted-foreground",
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="text-muted-foreground font-mono text-xs">
                        {item.hint}
                      </span>
                    </span>
                    <Switch
                      id={id}
                      checked={on}
                      onCheckedChange={(next) =>
                        setEnabled((prev) => ({ ...prev, [item.id]: next }))
                      }
                      className="data-[state=checked]:bg-foreground"
                    />
                  </label>

                  {i % 2 === 0 && (
                    <DashedLine
                      orientation="vertical"
                      className="absolute top-0 right-0 max-sm:hidden"
                    />
                  )}
                  {i < items.length - 1 && (
                    <DashedLine
                      className={cn(
                        "absolute inset-x-0 bottom-0",
                        isLastRow && "sm:hidden",
                      )}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="mt-16 md:mt-20 lg:mt-24">
          <Pipeline />
        </div>
      </div>
    </section>
  );
};
