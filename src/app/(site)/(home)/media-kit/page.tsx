import type { Metadata } from "next";
import type { ReactNode } from "react";

import { FORMATS, GOALS } from "@/components/home-2/who-we-are/data";
import { ScaleVar } from "@/components/media-kit/scale-var";
import { Button } from "@/components/ui/button";
import { getCases, type CaseStudy } from "@/lib/cases";
import { tryLoad } from "@/lib/payload";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Медиакит — Central ADV",
  description:
    "Медиакит Central ADV: охват, форматы, технологии, таргетинги и кейсы programmatic-рекламы.",
  alternates: { canonical: "/media-kit" },
  robots: { index: false, follow: true },
};

const NOISE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwBAMAAAClLOS0AAAAElBMVEUAAAAAAAAAAAAAAAAAAAAAAADgKxmiAAAABnRSTlMCCgkGBAVJOAVJAAAASklEQVQ4y2NgGAWjYBSMglEwCgY/YGRgZBQUYmJiZGQEkYwMjIyMgoKCjIyMIJKBgRFIMjIyAklGRkYGRkFBYEcwMDIyMjAOUQAA1I4HwVwZAkYAAAAASUVORK5CYII=";

// Цифры 8 лет, 11 000+ и 1 млрд+ взяты из макета Figma, остальное с сайта и от заказчика.
const STATS = [
  { value: "8 лет", label: "на рынке интернет-рекламы" },
  { value: "11 000+", label: "рекламных кампаний" },
  { value: "1 млрд+", label: "показов ежемесячно" },
  { value: "50+", label: "брендов нам доверяют" },
];

const FORMAT_CHIPS = ["Display", "Video", "CTV", "Mobile", "Native"];
const CHANNEL_CHIPS = [
  "Сайты",
  "Соцсети",
  "Мобильные приложения",
  "Smart TV",
];

const INDUSTRIES = [
  "Авто",
  "FMCG",
  "Фарма",
  "E-commerce",
  "Услуги",
  "Финансы",
  "Недвижимость",
];

const TECH = [
  {
    title: "Bidding Autopilot",
    text: "Автоматическое управление ставками: модель закупки релевантного трафика, который вероятнее совершит целевое действие.",
  },
  {
    title: "Anti-Fraud",
    text: "Защита от мошеннического трафика.",
  },
  {
    title: "Brand Safety",
    text: "Защита бренда от негативного информационного окружения.",
  },
  {
    title: "Look-alike",
    text: "Поиск пользователей, похожих на ваших клиентов.",
  },
  {
    title: "Cross-device",
    text: "Отслеживание пути пользователя на разных устройствах.",
  },
  {
    title: "Geo-fence",
    text: "Супергео-таргетинг для работы с локальной аудиторией.",
  },
];

const TARGETING = [
  "Гео и Супер-Гео",
  "Интересы и поведение",
  "Контекст страницы",
  "Look-alike",
  "Cross-device",
  "Погода и время",
  "Дневные части",
  "Сегменты DMP",
  "White / Black lists",
  "Ретаргетинг",
];

const PRICING = ["CPM", "CPC", "CPV", "CPI", "CPA"];

type Slot = { category: string; match?: RegExp; exclude?: RegExp };

const MARKET = /маркетплейс|wildberries|ozon|озон/i;

const SLOTS: Slot[] = [
  { category: "ecommerce-fmcg", exclude: MARKET },
  { category: "auto" },
  { category: "ecommerce-fmcg", match: MARKET },
  { category: "retail", match: /тц|торгов/i },
];

function pickCases(all: CaseStudy[]): CaseStudy[] {
  const used = new Set<string>();
  const result: CaseStudy[] = [];
  for (const slot of SLOTS) {
    const pool = all.filter(
      (item) => item.categorySlug === slot.category && !used.has(item.slug),
    );
    const text = (item: CaseStudy) => `${item.title} ${item.summary}`;
    const found =
      pool.find(
        (item) =>
          (!slot.match || slot.match.test(text(item))) &&
          (!slot.exclude || !slot.exclude.test(text(item))),
      ) ?? pool[0];
    if (found) {
      used.add(found.slug);
      result.push(found);
    }
  }
  return result;
}

const PAGE_CSS = `
.mk-root { --mk-scale: 1; }
.mk-slide-outer { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; }
.mk-slide-inner { position: absolute; left: 0; top: 0; transform-origin: top left; transform: scale(var(--mk-scale)); }
.mk-grid { background-image: linear-gradient(to right, rgba(242,242,240,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(242,242,240,0.06) 1px, transparent 1px); background-size: 44px 44px; }
@page { size: 1920px 1080px; margin: 0; }
@media print {
  .home-2:not(.mk-root) > :not(main) { display: none !important; }
  header.fixed { display: none !important; }
  html, body { background: #0b0b0c !important; }
  .mk-root, .mk-root * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .mk-slide-outer { width: 1920px; height: 1080px; aspect-ratio: auto; break-after: page; page-break-after: always; }
  .mk-slide-outer:last-of-type { break-after: auto; page-break-after: auto; }
  .mk-slide-inner { transform: none; }
  .mk-noprint { display: none !important; }
}
`;

const CARD = "border-border bg-card/70 rounded-[32px] border";
const CHIP =
  "font-ui bg-accent text-foreground/90 rounded-[14px] px-[22px] py-[12px] text-[26px]";

function Slide({ n, children }: { n: number; children: ReactNode }) {
  return (
    <section className="mk-slide-outer">
      <div
        className="mk-slide-inner bg-background text-foreground overflow-hidden"
        style={{ width: 1920, height: 1080 }}
      >
        <div aria-hidden className="mk-grid absolute inset-0" />
        <div className="relative flex h-full flex-col px-[120px] pt-[88px] pb-[120px]">
          {children}
        </div>
        <div className="font-ui text-muted-foreground absolute right-[120px] bottom-[44px] left-[120px] flex justify-between text-[20px]">
          <span>Central ADV · Медиакит</span>
          <span>{String(n).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
}

function Head({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
}) {
  return (
    <header className="max-w-[1500px]">
      <p className="font-ui text-muted-foreground text-[24px]">{eyebrow}</p>
      <h2 className="mt-[16px] text-[72px] leading-[1.05] text-balance">{title}</h2>
      {lead ? (
        <p className="text-muted-foreground mt-[24px] max-w-[1300px] text-[30px] leading-[1.4]">
          {lead}
        </p>
      ) : null}
    </header>
  );
}

export default async function MediaKitPage() {
  const loaded = await tryLoad("media-kit cases", getCases);
  const cases = loaded.ok ? pickCases(loaded.data) : [];
  const contactsN = cases.length > 0 ? 10 : 9;

  return (
    <div className="dark">
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />
      <div className="home-2 mk-root bg-background text-foreground">
        <ScaleVar />
        <div className="mk-noprint container flex items-center justify-between gap-4 pt-28 pb-6 xl:max-w-[1440px]!">
          <p className="font-ui text-muted-foreground text-[13px]">Медиакит Central ADV</p>
          <Button asChild size="lg" className="font-medeo btn-squared h-12 px-7">
            <a href="/media-kit.pdf" download>
              Скачать PDF
            </a>
          </Button>
        </div>

        <section className="mk-slide-outer">
          <div
            className="mk-slide-inner bg-background overflow-hidden"
            style={{ width: 1920, height: 1080 }}
          >
            <div aria-hidden className="mk-grid absolute inset-0" />
            <div
              className="absolute inset-[56px] overflow-hidden rounded-[48px]"
              style={{
                background:
                  "radial-gradient(120% 95% at 85% 10%, #a9c4ff 0%, #2a5bff 36%, #050505 80%)",
              }}
            >
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  backgroundImage: `url("${NOISE}")`,
                  backgroundSize: "200px auto",
                  backgroundRepeat: "repeat",
                  opacity: 0.12,
                }}
              />
              <div className="relative flex h-full flex-col justify-between p-[96px] text-white">
                <img
                  src="/central/logo-v2-white.svg"
                  alt="Central ADV"
                  width={255}
                  height={48}
                  style={{ height: 48, width: "auto" }}
                />
                <div>
                  <p className="font-ui text-[26px] text-white/75">Медиакит</p>
                  <h1 className="hero-title mt-[28px] max-w-[1400px] text-[112px] leading-[1.02]">
                    Эксперты <span className="text-white/60">в&nbsp;области</span>{" "}
                    {"Programmatic\u2011рекламы"}{" "}
                    <span className="text-white/60">и</span> {"AdTech\u2011решений"}
                  </h1>
                  <p className="font-medeo mt-[36px] max-w-[1000px] text-[34px] leading-[1.4] text-white/80">
                    Технологии, экспертиза и персональный подход для достижения
                    ваших целей в digital-маркетинге.
                  </p>
                </div>
                <p className="font-ui text-[24px] text-white/70">
                  central-adv.ru · info@central-adv.com
                </p>
              </div>
            </div>
          </div>
        </section>

        <Slide n={2}>
          <Head
            eyebrow="О компании"
            title="Независимая AdTech-компания с собственными технологиями"
            lead="Алгоритмы Central DSP обрабатывают сигналы в реальном времени, а стратегию определяют люди: мы адаптируем закупку, таргетинги и форматы под вашу задачу."
          />
          <ul className="mt-[64px] grid grid-cols-4 gap-[28px]">
            {STATS.map((stat) => (
              <li key={stat.label} className={`${CARD} p-[40px]`}>
                <p className="font-display text-[104px] leading-none">{stat.value}</p>
                <p className="font-ui text-muted-foreground mt-[20px] text-[26px]">
                  {stat.label}
                </p>
              </li>
            ))}
          </ul>
        </Slide>

        <Slide n={3}>
          <Head eyebrow="Охват" title="Охват 90% рунета через 30+ подключённых сетей" />
          <ul className="mt-[56px] grid grid-cols-2 gap-[28px]">
            <li className={`${CARD} p-[48px]`}>
              <p className="font-display text-[200px] leading-none">90%</p>
              <p className="font-ui text-muted-foreground mt-[16px] text-[30px]">
                аудитории рунета
              </p>
            </li>
            <li className={`${CARD} p-[48px]`}>
              <p className="font-display text-[200px] leading-none">30+</p>
              <p className="font-ui text-muted-foreground mt-[16px] text-[30px]">
                подключённых рекламных сетей
              </p>
            </li>
          </ul>
          <div className="mt-[48px] flex flex-col gap-[28px]">
            <div className="flex items-center gap-[20px]">
              <p className="font-ui text-muted-foreground w-[160px] text-[24px]">Форматы</p>
              <ul className="flex flex-wrap gap-[14px]">
                {FORMAT_CHIPS.map((chip) => (
                  <li key={chip} className={CHIP}>{chip}</li>
                ))}
              </ul>
            </div>
            <div className="flex items-center gap-[20px]">
              <p className="font-ui text-muted-foreground w-[160px] text-[24px]">Каналы</p>
              <ul className="flex flex-wrap gap-[14px]">
                {CHANNEL_CHIPS.map((chip) => (
                  <li key={chip} className={CHIP}>{chip}</li>
                ))}
              </ul>
            </div>
          </div>
        </Slide>

        <Slide n={4}>
          <Head eyebrow="Что мы делаем" title="Решения для различных отраслей" />
          <ul className="mt-[64px] grid grid-cols-4 gap-[28px]">
            {INDUSTRIES.map((item, i) => (
              <li key={item} className={`${CARD} flex h-[230px] flex-col justify-between p-[36px]`}>
                <span className="font-ui text-muted-foreground text-[22px]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-[48px] leading-none">{item}</span>
              </li>
            ))}
          </ul>
        </Slide>

        <Slide n={5}>
          <Head
            eyebrow="Как мы работаем"
            title="Закупаем показы для аудитории, которой нужен ваш продукт"
          />
          <ul className="mt-[56px] grid grid-cols-4 gap-[28px]">
            {GOALS.map((goal) => (
              <li key={goal.id} className={`${CARD} p-[36px]`}>
                <span className={CHIP}>{goal.stage}</span>
                <h3 className="font-display mt-[28px] text-[40px] leading-[1.1]">{goal.title}</h3>
                <p className="text-muted-foreground mt-[20px] line-clamp-5 text-[24px] leading-[1.4]">
                  {goal.we}
                </p>
                <p className="font-ui text-muted-foreground mt-[24px] line-clamp-3 text-[20px]">
                  В отчёте: {goal.metrics}
                </p>
              </li>
            ))}
          </ul>
        </Slide>

        <Slide n={6}>
          <Head eyebrow="Форматы" title="Где показываем вашу рекламу" />
          <ul className="mt-[48px] grid grid-cols-5 gap-[24px]">
            {FORMATS.map((format) => (
              <li key={format.id} className={`${CARD} overflow-hidden`}>
                <img
                  src={`/formats/${format.id}.webp`}
                  alt={`Пример формата ${format.title}`}
                  className="h-[300px] w-full object-cover"
                />
                <div className="p-[28px]">
                  <p className="font-ui text-muted-foreground text-[18px] tracking-[0.14em] uppercase">
                    {format.pro}
                  </p>
                  <h3 className="font-display mt-[8px] text-[34px] leading-[1.1]">{format.title}</h3>
                  <p className="text-muted-foreground mt-[14px] line-clamp-4 text-[20px] leading-[1.4]">
                    {format.where}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Slide>

        <Slide n={7}>
          <Head
            eyebrow="Технологии"
            title="Programmatic-реклама нового уровня"
            lead="AI и машинное обучение максимизируют эффективность кампаний, гибко управляют бюджетом и закупками, обеспечивают безопасность и прозрачность."
          />
          <ul className="mt-[48px] grid grid-cols-3 gap-[28px]">
            {TECH.map((item) => (
              <li key={item.title} className={`${CARD} p-[36px]`}>
                <h3 className="font-display text-[40px] leading-[1.1]">{item.title}</h3>
                <p className="text-muted-foreground mt-[16px] text-[24px] leading-[1.4]">
                  {item.text}
                </p>
              </li>
            ))}
          </ul>
        </Slide>

        <Slide n={8}>
          <Head
            eyebrow="Таргетинги"
            title="Множество условий подбора аудитории"
            lead="Условия комбинируются внутри одной кампании. Итоговый отбор делает модель."
          />
          <ul className="mt-[48px] flex flex-wrap gap-[16px]">
            {TARGETING.map((item) => (
              <li key={item} className={`${CHIP} text-[30px]`}>
                {item}
              </li>
            ))}
          </ul>
          <div className={`${CARD} mt-[48px] flex items-center justify-between gap-[40px] p-[40px]`}>
            <p className="font-display text-[44px] leading-none">Модели оплаты</p>
            <ul className="flex gap-[16px]">
              {PRICING.map((item) => (
                <li key={item} className={`${CHIP} text-[34px]`}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Slide>

        {cases.length > 0 ? (
          <Slide n={9}>
            <Head eyebrow="Кейсы" title="Результаты в цифрах" />
            <ul className="mt-[40px] grid grid-cols-2 gap-[24px]">
              {cases.map((item) => (
                <li key={item.slug} className={`${CARD} p-[32px]`}>
                  <p className="font-ui text-muted-foreground text-[18px] tracking-[0.14em] uppercase">
                    {item.category}
                  </p>
                  <h3 className="font-display mt-[8px] line-clamp-2 text-[32px] leading-[1.15]">
                    {item.title}
                  </h3>
                  <ul className="mt-[16px] flex flex-wrap gap-[10px]">
                    {item.kpi.slice(0, 3).map((kpi) => (
                      <li key={kpi.label} className="font-ui bg-accent text-foreground/90 rounded-[10px] px-[16px] py-[8px] text-[20px]">
                        {kpi.label}: <span className="text-foreground">{kpi.value}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Slide>
        ) : null}

        <Slide n={contactsN}>
          <Head eyebrow="Контакты" title="Обсудим вашу задачу" />
          <ul className="mt-[72px] grid grid-cols-3 gap-[28px]">
            <li className={`${CARD} p-[40px]`}>
              <p className="font-ui text-muted-foreground text-[22px]">Почта</p>
              <p className="font-display mt-[16px] text-[40px]">info@central-adv.com</p>
            </li>
            <li className={`${CARD} p-[40px]`}>
              <p className="font-ui text-muted-foreground text-[22px]">Сайт</p>
              <p className="font-display mt-[16px] text-[40px]">central-adv.ru</p>
            </li>
            <li className={`${CARD} p-[40px]`}>
              <p className="font-ui text-muted-foreground text-[22px]">Telegram</p>
              <p className="font-display mt-[16px] text-[40px]">@central_adv_ru</p>
            </li>
          </ul>
        </Slide>
      </div>
    </div>
  );
}
