import type { UtmValues } from "@/lib/tools/calc/utm";

export interface UtmPreset {
  id: string;
  label: string;
  values: UtmValues;
  macros: string[];
  macrosValues?: Partial<UtmValues>;
}

const empty: UtmValues = {
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
  utm_term: "",
};

const DIRECT_MACROS = [
  "{campaign_id}", "{ad_id}", "{gbid}", "{keyword}", "{source_type}",
  "{source}", "{position_type}", "{device_type}", "{region_name}",
];
const VK_MACROS = ["{{campaign_id}}", "{{banner_id}}", "{{ad_plan_id}}"];

export const UTM_PRESETS: UtmPreset[] = [
  {
    id: "direct",
    label: "Яндекс Директ",
    values: { utm_source: "yandex", utm_medium: "cpc", utm_campaign: "", utm_content: "", utm_term: "" },
    macrosValues: { utm_campaign: "{campaign_id}", utm_content: "{ad_id}", utm_term: "{keyword}" },
    macros: DIRECT_MACROS,
  },
  {
    id: "direct-rsya",
    label: "Яндекс Директ РСЯ",
    values: { utm_source: "yandex", utm_medium: "cpc", utm_campaign: "", utm_content: "", utm_term: "" },
    macrosValues: { utm_campaign: "{campaign_id}", utm_content: "{ad_id}" },
    macros: DIRECT_MACROS,
  },
  {
    id: "vk",
    label: "VK Реклама",
    values: { utm_source: "vk_ads", utm_medium: "cpc", utm_campaign: "", utm_content: "", utm_term: "" },
    macrosValues: { utm_campaign: "{{campaign_id}}", utm_content: "{{banner_id}}" },
    macros: VK_MACROS,
  },
  {
    id: "telegram",
    label: "Telegram Ads",
    values: { ...empty, utm_source: "telegram", utm_medium: "cpc" },
    macros: [],
  },
  {
    id: "email",
    label: "Email-рассылка",
    values: { ...empty, utm_source: "email", utm_medium: "email" },
    macros: [],
  },
  { id: "custom", label: "Свои значения", values: empty, macros: [] },
];
