export type FlowStep = {
  key: "category" | "goal" | "geo" | "budget_range" | "contact";
  question: string;
  options: string[];
  hint: string;
  placeholder: string;
};

export const TELEGRAM_URL =
  process.env.NEXT_PUBLIC_TELEGRAM_URL || "https://t.me/centraldsp";
export const PRIVACY_URL = process.env.NEXT_PUBLIC_PRIVACY_URL || "/privacy";

export const CONSENT_TEXT_VERSION = "2026-01-draft";

export const FLOW_STEPS: FlowStep[] = [
  {
    key: "category",
    question: "Что будем рекламировать?",
    options: [
      "FMCG",
      "Недвижимость",
      "Авто",
      "Товары на маркетплейсах",
      "Акция или распродажа",
      "E-commerce",
      "Другое",
    ],
    hint: "Выберите ближайшее, уточним позже",
    placeholder: "Или напишите своими словами",
  },
  {
    key: "goal",
    question: "Какая главная цель кампании?",
    options: [
      "Охват целевой аудитории",
      "Узнаваемость бренда",
      "Трафик на сайт",
      "Заявки и продажи",
      "Возврат тех, кто уже был на сайте",
      "Пока не знаю, подскажите",
    ],
    hint: "Охват — сколько людей из вашей аудитории увидят рекламу. Узнаваемость — чтобы о вас запомнили. Возврат — реклама тем, кто заходил на сайт, но не купил",
    placeholder: "Например: охватить аудиторию в моём городе",
  },
  {
    key: "geo",
    question: "Где показываем рекламу?",
    options: [
      "Вся Россия",
      "Москва и МО",
      "Санкт-Петербург и ЛО",
      "Города-миллионники",
      "Свой регион",
    ],
    hint: "Город, регион или несколько",
    placeholder: "Напишите регион или города",
  },
  {
    key: "budget_range",
    question: "Какой бюджет на месяц?",
    options: [
      "до 150 тыс. ₽",
      "150–500 тыс. ₽",
      "500 тыс. – 1 млн ₽",
      "от 1 млн ₽",
      "Пока не знаю",
    ],
    hint: "Это ориентир, не обязательство. Точную сумму обсудим с менеджером",
    placeholder: "Укажите сумму в месяц",
  },
  {
    key: "contact",
    question: "Как с вами связаться?",
    options: [],
    hint: "Email, Telegram или телефон. Сайт можно добавить, если есть, так быстрее подготовим план",
    placeholder: "site.ru, @telegram, телефон или email",
  },
];

export const FLOW_TEXT = {
  greeting:
    "Привет! Я агент Central ADV. Ответьте на 5 коротких вопросов — и мы подготовим план под вашу задачу.",
  consentQuestion:
    "Чтобы принять заявку, нам нужно ваше согласие на обработку контактных данных. Мы используем их только для связи с вами по этой заявке.",
  consentAgree: "Согласен",
  consentRead: "Прочитать условия",
  consentThanks: "Спасибо!",
  consentRepeat: "Нажмите «Согласен», чтобы мы могли принять заявку.",
  consentRefused:
    "Без согласия мы не сможем принять заявку. Если удобнее, напишите нам напрямую в Telegram",
  telegramLabel: "Написать в Telegram",
  reviewIntro: "Проверьте заявку перед отправкой:",
  send: "Отправить",
  edit: "Изменить",
  done: "Заявка принята. Менеджер Central ADV свяжется с вами в рабочее время.",
  contactMissing: "Укажите хотя бы один способ связи: email, Telegram или телефон",
  sendFailed:
    "Не получилось отправить. Попробуйте ещё раз или напишите нам в Telegram",
};

export const REFUSAL_RE = /^\s*(нет|не\s*согласен|не\s*согласна|no|не хочу)\b/i;

const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]{2,}/;
const TELEGRAM_RE = /(^|\s)@[a-z0-9_]{4,}/i;
const PHONE_RE = /(\+?\d[\d\s()-]{8,}\d)/;

export const hasContact = (value: string) =>
  EMAIL_RE.test(value) || TELEGRAM_RE.test(value) || PHONE_RE.test(value);
