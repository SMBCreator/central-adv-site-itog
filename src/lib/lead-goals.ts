export const LEAD_GOALS = ["Охват", "Трафик", "Установки", "Лиды", "Продажи"] as const;
export type LeadGoal = (typeof LEAD_GOALS)[number];
