"use client";

import { useCallback, useEffect, useId, useState, type ReactNode } from "react";

import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CURRENCIES,
  DEFAULT_CURRENCY,
  type CurrencyCode,
} from "@/lib/tools/currencies";
import { parseNumber } from "@/lib/tools/parse";
import { cn } from "@/lib/utils";

const CURRENCY_KEY = "tools:currency";

export function useCurrency(): [CurrencyCode, (code: CurrencyCode) => void] {
  const [currency, setCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);

  useEffect(() => {
    const saved = window.localStorage.getItem(CURRENCY_KEY);
    if (saved && CURRENCIES.some((c) => c.code === saved)) {
      setCurrency(saved as CurrencyCode);
    }
  }, []);

  const update = useCallback((code: CurrencyCode) => {
    setCurrency(code);
    window.localStorage.setItem(CURRENCY_KEY, code);
  }, []);

  return [currency, update];
}

export interface FieldCheck {
  value: number | null;
  error: string | null;
}

export function checkField(
  raw: string,
  opts: { required?: boolean; min?: number; max?: number } = {},
): FieldCheck {
  const { required = false, min = 0, max } = opts;
  if (raw.trim() === "") {
    return { value: null, error: required ? "Заполните поле" : null };
  }
  const value = parseNumber(raw);
  if (value === null) return { value: null, error: "Введите число" };
  if (value < min) {
    return {
      value: null,
      error: min === 0 ? "Значение не может быть отрицательным" : `Не меньше ${min}`,
    };
  }
  if (max !== undefined && value > max) {
    return { value: null, error: `Не больше ${max}` };
  }
  return { value, error: null };
}

interface NumberFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  hint?: string;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  optional?: boolean;
}

export function NumberField({
  label,
  value,
  onChange,
  error,
  hint,
  prefix,
  suffix,
  placeholder,
  optional,
}: NumberFieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-ui text-muted-foreground text-[13px]">
        {label}
        {optional ? <span className="opacity-70"> · необязательно</span> : null}
      </label>
      <div className="relative">
        {prefix ? (
          <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-base">
            {prefix}
          </span>
        ) : null}
        <Input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "h-11 rounded-xl text-base tabular-nums md:text-base",
            prefix && "pl-9",
            suffix && "pr-14",
          )}
        />
        {suffix ? (
          <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm">
            {suffix}
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-err`} className="text-destructive text-[13px]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-muted-foreground text-[13px]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  error,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string | null;
  type?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-ui text-muted-foreground text-[13px]">
        {label}
      </label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-xl text-base md:text-base"
      />
      {error ? (
        <p className="text-destructive text-[13px]">{error}</p>
      ) : hint ? (
        <p className="text-muted-foreground text-[13px]">{hint}</p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onValueChange,
  options,
}: {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <span id={id} className="font-ui text-muted-foreground text-[13px]">
        {label}
      </span>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger
          aria-labelledby={id}
          className="data-[size=default]:h-11 w-full rounded-xl text-base"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function CurrencySelect({
  value,
  onChange,
}: {
  value: CurrencyCode;
  onChange: (code: CurrencyCode) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <SelectField
        label="Валюта"
        value={value}
        onValueChange={(v) => onChange(v as CurrencyCode)}
        options={CURRENCIES.map((c) => ({ value: c.code, label: c.label }))}
      />
      <p className="text-muted-foreground text-[13px] leading-snug">
        Валюта влияет только на отображение, пересчёт по курсу не выполняется.
        Вводите все суммы в одной валюте.
      </p>
    </div>
  );
}

export function ResultCard({
  label,
  value,
  note,
  tone = "default",
  className,
}: {
  label: string;
  value: string;
  note?: string;
  tone?: "default" | "good" | "bad";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-border bg-background flex flex-col gap-1.5 rounded-2xl border p-4 sm:p-5",
        className,
      )}
    >
      <span className="font-ui text-muted-foreground text-[13px]">{label}</span>
      <span
        aria-live="polite"
        className={cn(
          "font-display text-2xl leading-none tabular-nums sm:text-3xl",
          tone === "good" && "text-[#2a5bff]",
          tone === "bad" && "text-destructive",
        )}
      >
        {value}
      </span>
      {note ? (
        <span className="text-muted-foreground text-[13px] leading-snug">{note}</span>
      ) : null}
    </div>
  );
}

export function CopyButton({
  text,
  label = "Копировать",
  variant = "outline",
  disabled,
}: {
  text: string;
  label?: string;
  variant?: "outline" | "default" | "ghost";
  disabled?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);

  return (
    <Button
      type="button"
      variant={variant}
      disabled={disabled}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}
      className="font-medeo btn-squared h-11 rounded-xl px-5"
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{copied ? "Скопировано" : label}</span>
    </Button>
  );
}

export function ResetButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className="font-medeo btn-squared h-11 rounded-xl px-5"
    >
      Сбросить
    </Button>
  );
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "bg-muted grid w-full gap-1 rounded-2xl p-1 sm:flex sm:w-fit sm:flex-wrap",
        tabs.length <= 3
          ? "grid-cols-1"
          : "grid-cols-2 [&>*:last-child:nth-child(odd)]:col-span-2",
      )}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              "font-medeo focus-visible:ring-ring min-h-11 rounded-xl px-4 py-2 text-center text-sm leading-tight text-balance transition-colors outline-none focus-visible:ring-2 sm:min-h-10 sm:whitespace-nowrap",
              active
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function CalculatorShell({
  children,
  actions,
}: {
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="border-border bg-card flex flex-col gap-6 rounded-3xl border p-5 sm:p-8">
      {children}
      {actions ? <div className="grid grid-cols-1 gap-3 min-[480px]:flex min-[480px]:flex-wrap [&>*]:w-full min-[480px]:[&>*]:w-auto">{actions}</div> : null}
    </div>
  );
}

export function Notice({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "warn";
}) {
  return (
    <p
      role={tone === "warn" ? "alert" : undefined}
      className={cn(
        "rounded-xl border px-4 py-3 text-[14px] leading-snug",
        tone === "warn"
          ? "border-destructive/40 text-destructive"
          : "border-border text-muted-foreground",
      )}
    >
      {children}
    </p>
  );
}
