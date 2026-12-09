export const LEAD_GOALS = [
  "Увеличение узнаваемости бренда",
  "Выход продукта",
  "Трафик на сайт",
  "Регистрации",
  "Охват целевой аудитории",
  "Другое",
] as const;
export type LeadGoal = (typeof LEAD_GOALS)[number];
