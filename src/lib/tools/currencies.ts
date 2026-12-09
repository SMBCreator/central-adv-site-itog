export type CurrencyCode = "RUB" | "BYN" | "USD" | "EUR" | "KZT" | "CNY";

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  locale: string;
  label: string;
}

export const CURRENCIES: Currency[] = [
  { code: "RUB", symbol: "₽", locale: "ru-RU", label: "Рубль, ₽" },
  { code: "BYN", symbol: "Br", locale: "ru-BY", label: "Белорусский рубль, Br" },
  { code: "USD", symbol: "$", locale: "en-US", label: "Доллар, $" },
  { code: "EUR", symbol: "€", locale: "de-DE", label: "Евро, €" },
  { code: "KZT", symbol: "₸", locale: "ru-KZ", label: "Тенге, ₸" },
  { code: "CNY", symbol: "¥", locale: "zh-CN", label: "Юань, ¥" },
];

export const DEFAULT_CURRENCY: CurrencyCode = "RUB";

export function getCurrency(code: CurrencyCode): Currency {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}
