import Image from "next/image";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { formatDate, type BlogArticle } from "@/lib/blog/shared";

export function BlogStack({ articles }: { articles: BlogArticle[] }) {
  return (
    <ul className="flex flex-col gap-3 sm:gap-4">
      {articles.slice(0, 3).map((article) => (
        <li key={article.slug}>
          <Link
            href={`/blog/${article.slug}`}
            className="group border-border bg-card hover:border-foreground/20 focus-visible:ring-ring flex items-stretch gap-4 rounded-3xl border p-3 transition-[border-color,box-shadow] duration-300 outline-none hover:shadow-[0_12px_40px_-16px_rgba(0,0,0,0.2)] focus-visible:ring-2 sm:gap-6 sm:p-4"
          >
            <span className="relative order-last size-20 shrink-0 self-center overflow-hidden rounded-2xl sm:size-28 sm:rounded-3xl">
              <Image
                src={article.image}
                alt={article.imageAlt}
                fill
                sizes="(min-width: 640px) 112px, 80px"
                quality={90}
                className="object-contain transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </span>

            <span className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-1">
              <span className="flex flex-col gap-2">
                <span className="font-ui text-muted-foreground flex flex-wrap items-center gap-x-2 text-[12px]">
                  <span>{article.category}</span>
                  <span aria-hidden>·</span>
                  <span>{article.readingMinutes} мин</span>
                </span>
                <span className="font-display text-foreground text-base leading-[1.2] text-balance sm:text-xl">
                  {article.cardTitle}
                </span>
              </span>

              <span className="flex items-center justify-between gap-3">
                <span className="font-ui text-muted-foreground hidden text-[12px] sm:block">
                  {formatDate(article.publishedAt)}
                </span>
                <span className="bg-secondary text-foreground group-hover:bg-foreground group-hover:text-background ml-auto flex size-9 items-center justify-center rounded-full transition-colors duration-300">
                  <ArrowUpRight aria-hidden className="size-4" />
                  <span className="sr-only">Читать статью</span>
                </span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
