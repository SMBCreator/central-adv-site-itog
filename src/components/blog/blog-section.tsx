import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { BlogStack } from "@/components/blog/blog-stack";
import { RevealHeading } from "@/components/home-2/reveal-heading";
import { Button } from "@/components/ui/button";
import { ContentUnavailable } from "@/components/content-unavailable";
import { getLatestArticles } from "@/lib/blog";
import { tryLoad } from "@/lib/payload";

export async function BlogSection() {
  const loaded = await tryLoad("latest articles", () => getLatestArticles(3));

  return (
    <section
      id="blog"
      aria-labelledby="blog-title"
      className="relative scroll-mt-24 overflow-hidden py-14 lg:py-24"
    >
      <div className="container grid items-center gap-10 lg:grid-cols-2 lg:gap-16 xl:max-w-[1440px]!">
        <div className="flex flex-col items-start text-left">
          <p className="font-ui text-muted-foreground text-[13px]">Блог</p>
          <RevealHeading
            id="blog-title"
            text="Разбираем программатик без воды"
            wrapperClassName="mt-4"
            className="max-w-xl text-3xl leading-[1.05] text-balance sm:text-5xl"
          />
          <p className="font-medeo text-muted-foreground mt-5 max-w-md text-[15px] leading-relaxed text-pretty sm:text-base">
            Статьи о рекламных технологиях, трендах рынка и практике запуска
            кампаний.
          </p>

          <Button asChild size="lg" className="btn-squared mt-8 h-12 px-7">
            <Link href="/blog">
              Все статьи
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </Button>
        </div>

        {loaded.ok ? (
          <BlogStack articles={loaded.data} />
        ) : (
          <ContentUnavailable what="статьи" />
        )}
      </div>
    </section>
  );
}
