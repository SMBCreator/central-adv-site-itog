"use client";

import Image from "next/image";
import Link from "next/link";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { formatDate, type BlogArticle } from "@/lib/blog/shared";

const SPRING = { type: "spring", stiffness: 160, damping: 18, mass: 1 } as const;

export function BlogGrid({ articles }: { articles: BlogArticle[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-3">
      {articles.map((article, index) => (
        <motion.li
          key={article.slug}
          initial={
            reduceMotion
              ? false
              : { opacity: 0, scale: 0.9, y: 40, rotate: index % 2 ? 4 : -4 }
          }
          animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
          transition={{ ...SPRING, delay: reduceMotion ? 0 : index * 0.07 }}
          className={index === 0 ? "col-span-2 lg:col-span-1" : undefined}
        >
          <Link
            href={`/blog/${article.slug}`}
            className="group focus-visible:ring-ring flex flex-col gap-4 rounded-[2rem] outline-none focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <div
              className={
                "border-background ring-border bg-muted relative aspect-square overflow-hidden rounded-[2rem] border-4 shadow-lg ring-1 transition-transform duration-500 ease-out group-hover:scale-[1.02] md:rounded-[3rem] md:border-[6px]"
              }
            >
              <Image
                src={article.image}
                alt={article.imageAlt}
                fill
                priority={index < 2}
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
            <div className="flex flex-col gap-2 px-1">
              <p className="font-ui text-muted-foreground text-[12px]">
                {article.category} · {article.readingMinutes} мин
              </p>
              <h2 className="text-[15px] leading-[1.2] text-balance sm:text-xl">
                <span className="inline">{article.cardTitle}</span>
                <ArrowUpRight
                  aria-hidden
                  className="ml-1 inline size-4 -translate-x-1 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                />
              </h2>
              <time
                dateTime={article.publishedAt}
                className="font-ui text-muted-foreground text-[12px]"
              >
                {formatDate(article.publishedAt)}
              </time>
            </div>
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}
