"use client";

import { useEffect, useId, useRef, useState } from "react";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { NavClock } from "@/components/blocks/nav-clock";
import { OpenBriefButton } from "@/components/open-brief-button";
import { Button } from "@/components/ui/button";
import { SITE_NAV } from "@/lib/site-nav";
import { MAX_URL, PHONE_HREF, TELEGRAM_URL, VK_URL } from "@/lib/social-links";
import { cn } from "@/lib/utils";

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

const MENU = SITE_NAV;

const LEGAL = [{ label: "Политика конфиденциальности", href: "/privacy" }];

const BadgeIcon = ({ text }: { text: string }) => (
  <span aria-hidden className="text-[10px] leading-none font-semibold tracking-tight">
    {text}
  </span>
);

const SOCIAL = [
  { label: "ВКонтакте", href: VK_URL, icon: <BadgeIcon text="VK" /> },
  { label: "Telegram", href: TELEGRAM_URL, icon: <BadgeIcon text="TG" /> },
  {
    label: "MAX",
    href: MAX_URL,
    icon: <BadgeIcon text="MAX" />,
  },
];

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-muted-foreground text-[10px] tracking-[0.22em] uppercase">
    {children}
  </p>
);

export const Navbar = ({ brand = "default" }: { brand?: "default" | "v2" }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const shellRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!shellRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);
  // On mobile the closed header at the very top matches the page backdrop's
  // inset and top corner radius, sitting flush over it, then morphs into the pill.
  const docked = !scrolled && !open;

  return (
    <header
      ref={shellRef}
      data-open={open}
      data-docked={docked}
      className={cn(
        "font-ui group/nav bg-background/70 fixed left-1/2 z-50 -translate-x-1/2 border p-1.5 backdrop-blur-md lg:top-8 lg:rounded-[28px]",
        `transition-[width,top,border-radius] duration-[600ms] ${EASE} lg:transition-[width]`,
        docked
          ? "top-2.5 rounded-t-4xl rounded-b-2xl"
          : "top-5 rounded-[28px]",
        open
          ? "w-[min(calc(100vw-2rem),440px)]"
          : docked
            ? "w-[calc(100vw-1.25rem)] lg:w-[min(calc(100vw-2rem),400px)]"
            : "w-[min(calc(100vw-2rem),400px)]",
      )}
    >
      <div className="text-foreground grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-[22px] px-4 py-1.5">
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="focus-visible:ring-ring/50 -ml-1 flex h-9 items-center gap-2.5 justify-self-start rounded-full px-1 outline-none focus-visible:ring-2"
        >
          <span
            aria-hidden
            className={`relative size-5 transition-transform duration-500 ${EASE} group-data-[open=true]/nav:rotate-90`}
          >
            <span
              className={`bg-foreground absolute top-1.5 left-px h-px w-[18px] rounded-full transition-all duration-500 ${EASE} group-data-[open=true]/nav:top-[9px] group-data-[open=true]/nav:rotate-45`}
            />
            <span
              className={`bg-foreground absolute top-3 left-px h-px w-[18px] rounded-full transition-all duration-500 ${EASE} group-data-[open=true]/nav:top-[9px] group-data-[open=true]/nav:-rotate-45`}
            />
          </span>
          <span className="relative h-5 w-16 overflow-hidden text-left text-sm leading-5">
            <span
              className={`absolute inset-0 transition-all duration-500 ${EASE} group-data-[open=true]/nav:-translate-y-[110%] group-data-[open=true]/nav:opacity-0`}
            >
              Меню
            </span>
            <span
              aria-hidden
              className={`absolute inset-0 translate-y-[110%] opacity-0 transition-all duration-500 ${EASE} group-data-[open=true]/nav:translate-y-0 group-data-[open=true]/nav:opacity-100`}
            >
              Закрыть
            </span>
          </span>
          <span className="sr-only">{open ? "Закрыть меню" : "Открыть меню"}</span>
        </button>

        <Link
          href="/"
          onClick={close}
          className="focus-visible:ring-ring/50 flex shrink-0 items-center rounded-md outline-none focus-visible:ring-2"
        >
          {brand === "v2" ? (
            <>
              <Image
                src="/central/logo-v2-black.svg"
                alt="Central ADV"
                width={255}
                height={48}
                className="h-auto w-[118px] sm:w-[132px] dark:hidden"
                priority
              />
              <Image
                src="/central/logo-v2-white.svg"
                alt="Central ADV"
                width={255}
                height={48}
                className="hidden h-auto w-[118px] sm:w-[132px] dark:block"
                priority
              />
            </>
          ) : (
            <Image
              src="/central/logo-black.svg"
              alt="Central Advertising"
              width={151}
              height={18}
              className="h-auto w-[104px] sm:w-[118px]"
              priority
            />
          )}
        </Link>

        <div className="flex items-center gap-1 justify-self-end">
          <span className="max-[340px]:hidden">
            <NavClock />
          </span>
        </div>
      </div>

      <div
        id={panelId}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-[600ms] ${EASE} ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div
            className={cn(
              `flex flex-col gap-5 px-4 pt-7 pb-4 transition-all duration-[550ms] ${EASE}`,
              open
                ? "translate-y-0 opacity-100 delay-100"
                : "translate-y-1.5 opacity-0",
            )}
          >
            <nav aria-label="Основное меню" className="flex flex-col gap-2">
              <Eyebrow>Меню</Eyebrow>
              <ul>
                {MENU.map((item, i) => {
                  const active = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={close}
                        aria-current={active ? "page" : undefined}
                        className={`group/link flex items-baseline gap-3 py-1.5 text-2xl tracking-[-0.01em] transition-all duration-400 ${EASE} hover:translate-x-1 hover:opacity-70`}
                      >
                        <span className="text-muted-foreground w-5 text-[11px] tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {item.label}
                        {active && (
                          <span
                            aria-hidden
                            className="bg-foreground ml-1 size-1.5 self-center rounded-full"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" asChild>
                <OpenBriefButton onClick={close}>Написать</OpenBriefButton>
              </Button>
              <Button asChild>
                <a href={PHONE_HREF} onClick={close}>
                  Позвонить
                </a>
              </Button>
            </div>

            <hr className="border-border" />

            <div className="flex items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <Eyebrow>Информация</Eyebrow>
                <ul>
                  {LEGAL.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={close}
                        className="text-sm opacity-75 transition-opacity hover:opacity-100"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col items-end gap-2">
                <Eyebrow>Соцсети</Eyebrow>
                <ul className="flex gap-1">
                  {SOCIAL.map(({ label, href, icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="hover:bg-muted grid h-7 min-w-7 place-items-center rounded-lg px-1 transition-all duration-300 hover:-translate-y-px"
                      >
                        {icon}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
