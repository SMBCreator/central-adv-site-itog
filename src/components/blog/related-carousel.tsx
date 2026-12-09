"use client";

import { useCallback, useEffect, useState } from "react";

import Image from "next/image";
import Link from "next/link";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import type { BlogArticle } from "@/lib/blog/shared";

const arrow =
  "border-border hover:bg-accent focus-visible:ring-ring flex size-11 items-center justify-center rounded-full border outline-none transition-colors duration-300 focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-30";

export function RelatedCarousel({ articles }: { articles: BlogArticle[] }) {
  const [viewportRef, embla] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: false,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const sync = useCallback(() => {
    if (!embla) return;
    setCanPrev(embla.canScrollPrev());
    setCanNext(embla.canScrollNext());
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    sync();
    embla.on("select", sync).on("reInit", sync);
    return () => {
      embla.off("select", sync).off("reInit", sync);
    };
  }, [embla, sync]);

  return (
    <section
      aria-labelledby="related-title"
      className="border-border border-t py-14 lg:py-20"
    >
      <div className="container xl:max-w-[1440px]!">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="font-ui text-muted-foreground text-[13px]">Блог</p>
            <h2
              id="related-title"
              className="mt-3 text-3xl leading-[1.05] text-balance sm:text-5xl"
            >
              Читайте также
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Предыдущие статьи"
              disabled={!canPrev}
              onClick={() => embla?.scrollPrev()}
              className={arrow}
            >
              <ArrowLeft aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Следующие статьи"
              disabled={!canNext}
              onClick={() => embla?.scrollNext()}
              className={arrow}
            >
              <ArrowRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>

        <div ref={viewportRef} className="-mx-1 overflow-hidden px-1 py-2">
          <ul className="-ml-4 flex touch-pan-y items-start">
            {articles.map((article) => (
              <li
                key={article.slug}
                className="min-w-0 shrink-0 grow-0 basis-[72%] pl-4 sm:basis-[42%] lg:basis-[26%]"
              >
                <Link
                  href={`/blog/${article.slug}`}
                  className="group focus-visible:ring-ring flex flex-col gap-4 rounded-[2rem] outline-none focus-visible:ring-2"
                  draggable={false}
                >
                  <div className="border-background ring-border bg-muted relative aspect-square w-full overflow-hidden rounded-[2rem] border-4 ring-1">
                    <Image
                      src={article.image}
                      alt={article.imageAlt}
                      fill
                      sizes="(min-width: 1024px) 26vw, (min-width: 640px) 42vw, 72vw"
                      draggable={false}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-col gap-2 px-1">
                    <p className="font-ui text-muted-foreground text-[12px]">
                      {article.category} · {article.readingMinutes} мин
                    </p>
                    <h3 className="text-lg leading-[1.2] text-balance">
                      {article.cardTitle}
                    </h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
