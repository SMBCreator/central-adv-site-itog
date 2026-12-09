import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { OpenBriefButton } from "@/components/open-brief-button";
import { OpenSupportButton } from "@/components/open-support-button";
import { Button } from "@/components/ui/button";
import AnimatedGradient from "@/components/animated-gradient";
import { LiveImpressions } from "@/components/blocks/live-impressions";
import { LaunchRequest } from "@/components/blocks/solutions/launch-request";
import { Reveal } from "@/components/home-2/reveal";
import { RevealHeading } from "@/components/home-2/reveal-heading";
import { CopyEmailButton } from "@/components/copy-email-button";
import { SITE_NAV } from "@/lib/site-nav";
import { MAX_URL, PHONE_HREF, TELEGRAM_URL, VK_URL } from "@/lib/social-links";


const columns = [
  {
    title: "Навигация",
    links: SITE_NAV.map((item) => ({ name: item.label, href: item.href })),
  },
  {
    title: "Платформа",
    links: [
      { name: "Медиакит", href: "/media-kit" },
      { name: "Заполнить бриф", href: "#", brief: true },
    ],
  },
  {
    title: "Связь",
    links: [
      { name: "Telegram", href: TELEGRAM_URL },
      { name: "MAX", href: MAX_URL },
      { name: "Почта", href: "#", email: true },
      { name: "Телефон", href: PHONE_HREF },
    ],
  },
  {
    title: "Документы",
    links: [{ name: "Конфиденциальность", href: "/privacy" }],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden pt-16 lg:pt-20">
      <Reveal className="container xl:max-w-[1440px]!">
        <div className="relative isolate flex flex-col items-center overflow-hidden rounded-3xl px-6 py-10 text-center text-white sm:py-12 lg:py-14">
          <AnimatedGradient
            config={{
              preset: "custom",
              color1: "#050505",
              color2: "#2a5bff",
              color3: "#a9c4ff",
              rotation: -50,
              proportion: 42,
              scale: 0.2,
              speed: 22,
              distortion: 4,
              swirl: 55,
              swirlIterations: 10,
              softness: 100,
              offset: -299,
              shape: "Checks",
              shapeSize: 30,
            }}
            noise={{ opacity: 0.12 }}
          />
          <LiveImpressions />
          <RevealHeading
            text="Запустим рекламу, которая приносит результат"
            wrapperClassName="mt-6 max-w-2xl"
            className="text-3xl leading-[1.05] text-balance sm:text-5xl lg:text-6xl"
          />
          <p className="mt-5 max-w-lg text-base leading-snug text-pretty text-white/75">
            Расскажите о задаче: подберём каналы, настроим закупку и покажем,
            где ваш бюджет работает лучше всего.
          </p>
          <div className="mt-9 flex justify-center">
            <LaunchRequest modal />
          </div>
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-[20rem_1fr] lg:gap-16">
          <div className="max-w-xs">
            <Link href="/" aria-label="Central ADV" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/central/logo-v2-black.svg"
                alt="Central ADV"
                className="h-7 w-auto dark:hidden"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/central/logo-v2-white.svg"
                alt=""
                aria-hidden
                className="hidden h-7 w-auto dark:block"
              />
            </Link>
            <p className="text-muted-foreground mt-5 text-sm leading-relaxed">
              Эксперты в области Programmatic-рекламы и AdTech-решений:
              технологии, экспертиза и персональный подход.
            </p>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="btn-squared mt-6 h-11 px-5"
            >
              <OpenSupportButton>
                Задать вопрос
                <ArrowRight aria-hidden />
              </OpenSupportButton>
            </Button>
          </div>

          <nav
            aria-label="Нижняя навигация"
            className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:justify-self-end"
          >
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="font-ui text-muted-foreground text-xs">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.name}>
                      {"email" in link ? (
                        <CopyEmailButton className="text-left text-sm transition-opacity hover:opacity-70">
                          {link.name}
                        </CopyEmailButton>
                      ) : "brief" in link ? (
                        <OpenBriefButton className="text-left text-sm transition-opacity hover:opacity-70">
                          {link.name}
                        </OpenBriefButton>
                      ) : (
                        <Link
                          href={link.href}
                          {...(/^(https?:|tel:)/.test(link.href) && {
                            target: link.href.startsWith("http") ? "_blank" : undefined,
                            rel: "noopener noreferrer",
                          })}
                          className="text-sm transition-opacity hover:opacity-70"
                        >
                          {link.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="border-border mt-16 flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-ui text-muted-foreground text-[13px]">
            © 2026 Central ADV. Все права защищены.
          </p>
          <ul className="font-ui text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
            <li>
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-70">
                Telegram
              </a>
            </li>
            <li>
              <a href={MAX_URL} target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-70">
                MAX
              </a>
            </li>
            <li>
              <a href={VK_URL} target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-70">
                VK
              </a>
            </li>
            <li>
              <Link href="/privacy" className="transition-opacity hover:opacity-70">
                Конфиденциальность
              </Link>
            </li>
          </ul>
        </div>
      </Reveal>

      <div
        aria-hidden
        className="pointer-events-none mt-6 -mb-[0.18em] w-full text-center text-[15.5vw] leading-[0.9] font-semibold tracking-[-0.05em] whitespace-nowrap select-none"
        style={{ fontFamily: "var(--font-onest), Arial, sans-serif" }}
      >
        <span className="from-foreground/20 to-foreground/0 inline-block bg-gradient-to-b bg-clip-text px-[0.08em] text-transparent">
          Central ADV
        </span>
      </div>
    </footer>
  );
}
