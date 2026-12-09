import {
  Ban,
  Briefcase,
  Building2,
  Car,
  ChartNoAxesColumn,
  Database,
  Download,
  Gauge,
  Headset,
  LayoutTemplate,
  type LucideIcon,
  Network,
  Newspaper,
  Play,
  Repeat,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  Target,
  Tv,
  Users,
} from "lucide-react";

export type SegmentIcon = { icon: LucideIcon; title: string; sub: string };

export type PanelVisual =
  | { kind: "formats"; items: string[] }
  | { kind: "ssp" }
  | { kind: "funnel"; items: string[] };

export type Segment = {
  id: string;
  label: string;
  headline: [string, string];
  stack: [string, string, string, string, string];
  c1Title: string;
  c1Body: string;
  c1Btn: string;
  icons: SegmentIcon[];
  c4Title: string;
  c4Sub: string;
  c4Kicker: string;
  c4Visual: PanelVisual;
  c4CountLabel: string;
  c4Count: number;
  c4CountSuffix?: string;
  c4Btn: string;
  c4Href?: string;
  c4Action?: "media-kit";
  c3Title: string;
  c3Body: string;
  c3Tooltip: string;
  c5Big: string;
  c5Btn: string;
  c5Files: string[];
};

export const STACK_KEY_INDEX = 2;

export const segments: Segment[] = [
  {
    id: "brands",
    label: "Брендам",
    headline: ["Превращаем охват в узнаваемость,", "а узнаваемость в продажи."],
    stack: [
      "Проверенные площадки",
      "Качество контакта",
      "Brand Safety",
      "Частота контакта",
      "Омниканальность",
    ],
    c1Title: "Омниканальный охват без переплат",
    c1Body:
      "Объединяем баннеры, видео и Connected TV в одной кампании и выстраиваем сквозную частоту контакта: пользователь видит рекламу на ТВ, а действие совершает со смартфона.",
    c1Btn: "Обсудить кампанию бренда",
    icons: [
      { icon: ShieldCheck, title: "Brand Safety", sub: "Проверенные площадки" },
      { icon: LayoutTemplate, title: "Display", sub: "Охват и узнаваемость" },
      { icon: Play, title: "Online Video", sub: "Внимание" },
      { icon: Tv, title: "Smart TV и CTV", sub: "Большой экран" },
      { icon: Repeat, title: "Частота", sub: "Сквозной контакт" },
      { icon: RotateCcw, title: "Ретаргетинг", sub: "Повторный контакт" },
    ],
    c4Title: "Один медиаплан, все экраны",
    c4Sub:
      "Display, Video, CTV и Mobile управляются из одной системы. Частота и охват считаются сквозным образом.",
    c4Kicker: "Форматы в одной кампании",
    c4Visual: { kind: "formats", items: ["Display", "Video", "CTV", "Mobile"] },
    c4CountLabel: "Форматов в кампании",
    c4Count: 4,
    c4Btn: "Смотреть форматы",
    c4Href: "/#formats",
    c3Title: "Показ там, где ему место",
    c3Body:
      "Платформа выбирает среду под аудиторию и бренд, а закупка идёт в реальном времени.",
    c3Tooltip: "Показ выкуплен",
    c5Big: "Запускает команда Central ADV или вы сами в Self Service.",
    c5Btn: "Обсудить кампанию",
    c5Files: ["Video-охват.cmp", "CTV-пакет.cmp", "Brand-safe.cmp"],
  },
  {
    id: "agencies",
    label: "Агентствам",
    headline: ["Эффективное управление бюджетами", "и прозрачный результат для агентств."],
    stack: ["Self Service", "Full Service", "Прозрачная аналитика", "30+ SSP", "Техподдержка"],
    c1Title: "Надёжный AdTech-бэкграунд и понятная экономика",
    c1Body:
      "Подключайте Central DSP в Self Service или передайте медиабаинг команде Full Service. Прямой доступ к 30+ SSP, прозрачные условия работы и оперативная техподдержка.",
    c1Btn: "Стать партнёром",
    icons: [
      { icon: SlidersHorizontal, title: "Self Service", sub: "Свой кабинет" },
      { icon: Users, title: "Full Service", sub: "Команда рядом" },
      { icon: Network, title: "30+ SSP", sub: "Прямой доступ" },
      { icon: ChartNoAxesColumn, title: "Аналитика", sub: "White-label отчёты" },
      { icon: Gauge, title: "Оптимизация", sub: "Ручная и авто" },
      { icon: Headset, title: "Поддержка", sub: "Оперативно" },
    ],
    c4Title: "30+ SSP в одном окне",
    c4Sub:
      "Одна платформа вместо множества кабинетов. Подключайте нужные среды под задачу клиента.",
    c4Kicker: "Подключённые SSP",
    c4Visual: { kind: "ssp" },
    c4CountLabel: "SSP подключено",
    c4Count: 30,
    c4CountSuffix: "+",
    c4Btn: "Запросить медиа кит",
    c4Action: "media-kit",
    c3Title: "Отчёты, которые не стыдно показать клиенту",
    c3Body:
      "Статистика в реальном времени, white-label отчёты и выгрузка по таргетингам и срезам.",
    c3Tooltip: "Отчёт выгружен",
    c5Big: "Начните с одной кампании: выберите Full Service или Self Service.",
    c5Btn: "Запросить демо",
    c5Files: ["Клиент-A.cmp", "Клиент-B.cmp", "Клиент-C.cmp"],
  },
  {
    id: "verticals",
    label: "Отраслям",
    headline: ["Превращаем вашу нишу", "в понятную стратегию."],
    stack: ["E-commerce", "Недвижимость", "Своя связка", "Авто", "B2B"],
    c1Title: "Адаптация под длинный цикл сделки",
    c1Body:
      "Там, где решение принимается месяцами, выстраиваем цепочку показов: от экспертного видео до локального предложения.",
    c1Btn: "Обсудить задачу",
    icons: [
      { icon: ShoppingCart, title: "E-com", sub: "Каталог и повтор" },
      { icon: Building2, title: "Недвижимость", sub: "Локальные сценарии" },
      { icon: Car, title: "Авто", sub: "Длинное решение" },
      { icon: Briefcase, title: "B2B", sub: "Цепочка касаний" },
      { icon: Newspaper, title: "Контекст", sub: "Среда размещения" },
      { icon: Database, title: "Свои сегменты", sub: "Данные клиента" },
    ],
    c4Title: "От экспертного видео до локального предложения",
    c4Sub: "Выстраиваем последовательность показов по этапам воронки.",
    c4Kicker: "Цепочка показов",
    c4Visual: {
      kind: "funnel",
      items: ["Awareness", "Consideration", "Purchase", "Retention"],
    },
    c4CountLabel: "Этапов воронки",
    c4Count: 4,
    c4Btn: "Смотреть сценарий",
    c4Href: "/#who-we-are",
    c3Title: "Таргетинги под вашу нишу",
    c3Body:
      "Демография, интересы, контекст и СуперГео с радиусом до 500 метров — под цель кампании.",
    c3Tooltip: "Связка подобрана",
    c5Big: "Расскажите о вашей вертикали, а команда предложит модель работы и каналы.",
    c5Btn: "Обсудить задачу",
    c5Files: ["E-com.cmp", "Real-estate.cmp", "Auto.cmp", "B2B.cmp"],
  },
];

export const BID_LOG_LINES = [
  "bid_request · ssp_07 · video · msk",
  "brand_safety ✓ · viewability 0.72",
  "score 0.81 → bid 112 ₽ · win",
  "bid_request · ssp_19 · ctv · spb",
  "ivt_filter ✓ · score 0.64",
  "score 0.58 → outbid",
  "bid_request · ssp_03 · in-app",
  "score 0.77 → bid 71 ₽ · win",
  "bid_request · ssp_24 · display",
];
