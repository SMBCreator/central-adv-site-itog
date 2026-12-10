import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { FORMATS, GOALS } from "@/components/home-2/who-we-are/data";
import { MediaKitHero } from "@/components/media-kit/media-kit-hero";
import { PrintButton } from "@/components/media-kit/print-button";
import { Button } from "@/components/ui/button";
import { getCases, type CaseStudy } from "@/lib/cases";
import { tryLoad } from "@/lib/payload";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Медиакит — Central ADV",
  description:
    "Медиакит Central ADV: programmatic-реклама и AdTech-решения, форматы, таргетинги, команда и кейсы.",
  alternates: { canonical: "/media-kit" },
};

// Первые три цифры взяты из макета Figma, четвёртая — с сайта.
const STATS = [
  { value: "8 лет", label: "на рынке интернет-рекламы" },
  { value: "11 000+", label: "рекламных кампаний" },
  { value: "1 млрд+", label: "показов ежемесячно" },
  { value: "50+", label: "брендов нам доверяют" },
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

const PRINT_CSS = `
@page { size: A4 landscape; margin: 0; }
@media print {
  .home-2:not(.mk-root) > :not(main) { display: none !important; }
  .mk-root, .mk-root * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .mk-slide { break-after: page; break-inside: avoid; min-height: 100vh; }
  .mk-noprint { display: none !important; }
}
`;

function Section({
  id,
  eyebrow,
  title,
  lead,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mk-slide relative py-12 lg:py-16">
      <div className="container xl:max-w-[1440px]!">
        <header className="max-w-3xl">
          <p className="font-ui text-muted-foreground text-[13px]">{eyebrow}</p>
          <h2 className="mt-4 text-3xl leading-[1.05] text-balance sm:text-5xl">
            {title}
          </h2>
          {lead ? (
            <p className="text-muted-foreground mt-5 max-w-2xl text-base leading-relaxed text-pretty">
              {lead}
            </p>
          ) : null}
        </header>
        <div className="mt-10 lg:mt-12">{children}</div>
      </div>
    </section>
  );
}

const CARD = "border-border bg-card/60 rounded-3xl border p-6 backdrop-blur-sm";

export default async function MediaKitPage() {
  const loaded = await tryLoad("media-kit cases", getCases);
  const cases = loaded.ok ? pickCases(loaded.data) : [];

  return (
    <div className="dark">
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />
      <div className="home-2 mk-root bg-background text-foreground">
        <MediaKitHero>
          <p className="font-ui text-[13px] text-white/75">Медиакит Central ADV</p>
          <h1 className="hero-title mt-5 max-w-3xl text-[30px] leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
            Эксперты <span className="text-white/60">в&nbsp;области</span>{" "}
            {"Programmatic\u2011рекламы"}{" "}
            <span className="text-white/60">и</span> {"AdTech\u2011решений"}
          </h1>
          <p className="font-medeo mt-6 max-w-xl text-base leading-relaxed text-pretty text-white/80">
            Технологии, экспертиза и персональный подход для достижения ваших
            целей в digital-маркетинге.
          </p>
          <div className="mk-noprint mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <PrintButton className="font-medeo btn-squared h-12 bg-white px-7 text-black hover:bg-white/90" />
            <Button
              asChild
              size="lg"
              variant="outline"
              className="font-medeo btn-squared h-12 border-white/25 bg-white/10 px-7 text-white backdrop-blur-md hover:bg-white/20 hover:text-white"
            >
              <a href="https://t.me/central_adv_ru">
                Обсудить проект
                <ArrowRight aria-hidden />
              </a>
            </Button>
          </div>
        </MediaKitHero>

        <Section
          id="about"
          eyebrow="О компании"
          title="Независимая AdTech-компания с собственными технологиями"
          lead="Алгоритмы Central DSP обрабатывают сигналы в реальном времени, а стратегию определяют люди: мы адаптируем закупку, таргетинги и форматы под вашу задачу."
        >
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat) => (
              <li key={stat.label} className={CARD}>
                <p className="font-display text-4xl sm:text-5xl">{stat.value}</p>
                <p className="font-ui text-muted-foreground mt-3 text-[13px]">
                  {stat.label}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="how"
          eyebrow="Как мы работаем"
          title="Закупаем показы для аудитории, которой нужен ваш продукт"
          lead="Вы выбираете задачу и формат, остальное берём на себя: подбираем аудиторию и площадки, следим за результатом, присылаем понятный отчёт."
        >
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {GOALS.map((goal) => (
              <li key={goal.id} className={CARD}>
                <span className="font-ui bg-accent text-foreground/80 inline-block rounded-md px-2.5 py-1 text-[12px]">
                  {goal.stage}
                </span>
                <h3 className="font-display mt-4 text-xl leading-tight">
                  {goal.title}
                </h3>
                <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                  {goal.we}
                </p>
                <p className="font-ui text-muted-foreground mt-4 text-[12px]">
                  Смотрим в отчёте: {goal.metrics}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="formats"
          eyebrow="Рекламные форматы"
          title="Programmatic охватывает все цифровые форматы"
          lead="Достигаем аудиторию в нужном месте и в нужное время."
        >
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FORMATS.map((format) => (
              <li key={format.id} className={CARD}>
                <p className="font-ui text-muted-foreground text-[12px] tracking-[0.14em] uppercase">
                  {format.pro}
                </p>
                <h3 className="font-display mt-2 text-xl leading-tight">
                  {format.title}
                </h3>
                <p className="text-muted-foreground mt-3 line-clamp-4 text-sm leading-relaxed">
                  {format.where}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {format.tags.map((tag) => (
                    <li
                      key={tag}
                      className="font-ui bg-accent text-foreground/80 rounded-md px-2.5 py-1 text-[12px]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="targeting"
          eyebrow="Таргетинги"
          title="Множество условий подбора аудитории"
          lead="Условия комбинируются внутри одной кампании. Итоговый отбор делает модель."
        >
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {TARGETING.map((item) => (
              <li
                key={item}
                className="border-border bg-card/60 font-display rounded-2xl border px-5 py-4 text-base"
              >
                {item}
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="team"
          eyebrow="Команда"
          title="Маркетологи, аналитики и специалисты по рекламе"
          lead="Берём на себя всю работу и говорим на понятном языке."
        >
          <div className={CARD}>
            <p className="font-display text-2xl leading-snug text-balance sm:text-3xl">
              Наша команда ведёт кампании под ключ: от медиаплана до отчётов с
              результатами в цифрах.
            </p>
          </div>
        </Section>

        {cases.length > 0 ? (
          <Section
            id="cases"
            eyebrow="Кейсы"
            title="Результаты в цифрах"
            lead="Краткие примеры из разных категорий. Полные разборы есть на сайте."
          >
            <ul className="grid gap-4 md:grid-cols-2">
              {cases.map((item) => (
                <li key={item.slug} className={CARD}>
                  <p className="font-ui text-muted-foreground text-[12px] tracking-[0.14em] uppercase">
                    {item.category}
                  </p>
                  <h3 className="font-display mt-2 text-xl leading-snug text-balance">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground mt-3 line-clamp-3 text-sm leading-relaxed">
                    {item.summary}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {item.kpi.slice(0, 3).map((kpi) => (
                      <li
                        key={kpi.label}
                        className="font-ui bg-accent text-foreground/80 rounded-md px-2.5 py-1 text-[12px]"
                      >
                        {kpi.label}:{" "}
                        <span className="text-foreground font-medium">
                          {kpi.value}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/cases/${item.slug}`}
                    className="font-ui mk-noprint text-primary mt-5 inline-flex items-center gap-2 text-[14px]"
                  >
                    Подробнее
                    <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        <Section
          id="contacts"
          eyebrow="Контакты"
          title="Обсудим вашу задачу"
        >
          <ul className="grid gap-4 sm:grid-cols-3">
            <li className={CARD}>
              <p className="font-ui text-muted-foreground text-[12px]">Почта</p>
              <a
                href="mailto:info@central-adv.com"
                className="font-display mt-2 block text-xl"
              >
                info@central-adv.com
              </a>
            </li>
            <li className={CARD}>
              <p className="font-ui text-muted-foreground text-[12px]">Сайт</p>
              <a
                href="https://central-adv.ru"
                className="font-display mt-2 block text-xl"
              >
                central-adv.ru
              </a>
            </li>
            <li className={CARD}>
              <p className="font-ui text-muted-foreground text-[12px]">Telegram</p>
              <a
                href="https://t.me/central_adv_ru"
                className="font-display mt-2 block text-xl"
              >
                @central_adv_ru
              </a>
            </li>
          </ul>
        </Section>
      </div>
    </div>
  );
}
