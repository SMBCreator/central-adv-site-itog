import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { RevealHeading } from "@/components/home-2/reveal-heading";
import PopTiltCards, { type TiltCard } from "@/components/pop-tilt-cards";
import { Button } from "@/components/ui/button";
import { ContentUnavailable } from "@/components/content-unavailable";
import { CASE_CATEGORIES, getCategoryCounts } from "@/lib/cases";
import { tryLoad } from "@/lib/payload";

const pluralCases = (n: number) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} кейс`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} кейса`;
  return `${n} кейсов`;
};

export async function CasesSection() {
  const loaded = await tryLoad("case category counts", getCategoryCounts);
  const counts = loaded.ok ? loaded.data : null;
  const caption = (slug: string) =>
    counts ? pluralCases(counts[slug] ?? 0) : "";

  const cards: TiltCard[] = CASE_CATEGORIES.map((category) => ({
    id: category.slug,
    title: category.short,
    href: `/cases?category=${category.slug}`,
    caption: caption(category.slug),
    bg: category.bg,
    fg: category.fg,
    darkBg: category.darkBg,
    darkFg: category.darkFg,
  }));

  return (
    <section
      id="cases"
      aria-labelledby="cases-title"
      className="relative scroll-mt-24 overflow-hidden pb-14 lg:pb-16"
    >
      <div className="container xl:max-w-[1440px]!">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-ui text-muted-foreground text-[13px]">Кейсы</p>
          <RevealHeading
            id="cases-title"
            text="Результаты, подтвержденные цифрами"
            wrapperClassName="mt-4"
            className="text-3xl leading-[1.05] text-balance sm:text-5xl"
          />
          <p className="font-medeo text-muted-foreground mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-pretty sm:text-base">
            Выберите отрасль и посмотрите, как мы решали задачи брендов: от
            запуска продукта до продаж на маркетплейсах.
          </p>
        </div>

        {!loaded.ok && (
          <ContentUnavailable what="количество кейсов" className="mx-auto mt-8 max-w-2xl" />
        )}

        <div className="-mt-2 hidden sm:block">
          <PopTiltCards cards={cards} />
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-3 sm:hidden">
          {CASE_CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/cases?category=${category.slug}`}
                style={
                  {
                    "--card-bg": category.bg,
                    "--card-fg": category.fg,
                    "--card-bg-dark": category.darkBg,
                    "--card-fg-dark": category.darkFg,
                  } as React.CSSProperties
                }
                className="font-display flex h-28 flex-col justify-between rounded-xl bg-(--card-bg) p-4 text-(--card-fg) dark:bg-(--card-bg-dark) dark:text-(--card-fg-dark)"
              >
                <span className="text-lg leading-tight font-semibold text-balance">
                  {category.short}
                </span>
                <span className="font-ui text-[12px]">
                  {caption(category.slug)}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex justify-center">
          <Button asChild size="lg" className="btn-squared h-12 px-7">
            <Link href="/cases">
              Все кейсы
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
