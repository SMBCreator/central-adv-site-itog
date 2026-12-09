"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  CalculatorShell,
  CopyButton,
  Notice,
  ResetButton,
  SelectField,
  TextField,
} from "@/components/tools/fields";
import { buildUtm, type UtmValues } from "@/lib/tools/calc/utm";
import { UTM_PRESETS } from "@/lib/tools/utm-presets";

const FIELDS: { key: keyof UtmValues; label: string }[] = [
  { key: "utm_source", label: "utm_source: источник" },
  { key: "utm_medium", label: "utm_medium: тип трафика" },
  { key: "utm_campaign", label: "utm_campaign: кампания" },
  { key: "utm_content", label: "utm_content: объявление" },
  { key: "utm_term", label: "utm_term: ключевая фраза" },
];

export function UtmGenerator() {
  const [url, setUrl] = useState("");
  const [presetId, setPresetId] = useState("direct");
  const preset = UTM_PRESETS.find((p) => p.id === presetId) ?? UTM_PRESETS[0];
  const [useMacros, setUseMacros] = useState(true);
  const [translit, setTranslit] = useState(true);
  const [lower, setLower] = useState(true);
  const [values, setValues] = useState<UtmValues>({
    ...preset.values,
    ...preset.macrosValues,
  });

  const applyPreset = (id: string, macros: boolean) => {
    const p = UTM_PRESETS.find((x) => x.id === id) ?? UTM_PRESETS[0];
    setValues({ ...p.values, ...(macros ? p.macrosValues : {}) });
  };

  const result = useMemo(
    () => buildUtm(url, values, { transliterate: translit, lowercase: lower }),
    [url, values, translit, lower],
  );

  const reset = () => {
    setUrl("");
    setPresetId("direct");
    setUseMacros(true);
    applyPreset("direct", true);
  };

  return (
    <CalculatorShell
      actions={
        <>
          <CopyButton text={result.url ?? ""} label="Копировать ссылку" variant="default" disabled={!result.url} />
          <CopyButton text={result.params} label="Копировать только параметры" disabled={!result.params} />
          <ResetButton onClick={reset} />
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <TextField label="Адрес страницы" value={url} onChange={setUrl} placeholder="https://site.ru/landing" type="url" error={result.error} />
        </div>
        <SelectField
          label="Площадка"
          value={presetId}
          onValueChange={(v) => {
            setPresetId(v);
            applyPreset(v, useMacros);
          }}
          options={UTM_PRESETS.map((p) => ({ value: p.id, label: p.label }))}
        />
        <div className="flex flex-col justify-end gap-3 pb-1">
          <label className="flex items-center gap-3 text-[15px]">
            <Checkbox
              checked={useMacros}
              disabled={!preset.macrosValues}
              onCheckedChange={(c) => {
                const next = c === true;
                setUseMacros(next);
                applyPreset(presetId, next);
              }}
            />
            Использовать макросы площадки
          </label>
          <label className="flex items-center gap-3 text-[15px]">
            <Checkbox checked={translit} onCheckedChange={(c) => setTranslit(c === true)} />
            Транслитерировать кириллицу
          </label>
          <label className="flex items-center gap-3 text-[15px]">
            <Checkbox checked={lower} onCheckedChange={(c) => setLower(c === true)} />
            Приводить к нижнему регистру
          </label>
        </div>
        {FIELDS.map((f) => (
          <TextField
            key={f.key}
            label={f.label}
            value={values[f.key]}
            onChange={(v) => setValues((p) => ({ ...p, [f.key]: v }))}
          />
        ))}
      </div>

      {preset.macros.length > 0 ? (
        <div className="flex flex-col gap-2">
          <span className="font-ui text-muted-foreground text-[13px]">
            Макросы площадки: нажмите, чтобы скопировать
          </span>
          <ul className="flex flex-wrap gap-2">
            {preset.macros.map((m) => (
              <li key={m}>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(m)}
                  className="border-border hover:bg-accent focus-visible:ring-ring font-ui min-h-9 rounded-lg border px-3 text-[13px] outline-none focus-visible:ring-2"
                >
                  {m}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <span className="font-ui text-muted-foreground text-[13px]">Готовая ссылка</span>
        <output
          aria-live="polite"
          className="border-border bg-background block rounded-2xl border p-4 font-mono text-[14px] leading-relaxed break-all"
        >
          {result.url ?? "Введите адрес страницы, и ссылка соберётся автоматически."}
        </output>
        {result.warnings.map((w) => (
          <Notice key={w} tone="warn">{w}</Notice>
        ))}
      </div>
    </CalculatorShell>
  );
}
