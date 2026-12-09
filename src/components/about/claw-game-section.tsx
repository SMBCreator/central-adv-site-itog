"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { AnimatePresence, motion } from "motion/react";

import { ClawCaptcha } from "@/components/claw/claw-captcha";
import "@/components/claw/clawcaptcha.css";
import { Reveal } from "@/components/home-2/reveal";
import { RevealHeading } from "@/components/home-2/reveal-heading";
import { Button } from "@/components/ui/button";

const MIN_DISCOUNT = 5;
const MAX_DISCOUNT = 19;

const STEPS = [
  "Наведите захват на нужный аватар джойстиком или стрелками.",
  "Нажмите красную кнопку или пробел, чтобы схватить его.",
  "Донесите аватар до люка. Размер скидки определится случайно: от 5 до 19%.",
];

export function ClawGameSection() {
  const [discount, setDiscount] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const onVerify = () =>
    setDiscount(MIN_DISCOUNT + Math.floor(Math.random() * (MAX_DISCOUNT - MIN_DISCOUNT + 1)));

  const replay = () => {
    setDiscount(null);
    setRound((r) => r + 1);
  };

  return (
    <section id="game" className="scroll-mt-24 overflow-x-clip py-10 lg:py-16">
      <div className="container xl:max-w-[1440px]!">
        <Reveal className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
          <div className="mx-auto w-full max-w-xl text-center lg:mx-0 lg:max-w-none lg:text-left">
            <p className="font-ui text-muted-foreground text-[13px]">Игра со скидкой</p>
            <RevealHeading
              text="Сыграйте и получите скидку на запуск"
              wrapperClassName="mt-4"
              className="text-3xl leading-[1.05] text-balance sm:text-5xl"
            />
            <p className="text-muted-foreground mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-pretty sm:text-base lg:mx-0">
              Поймайте нужный аватар в игровом автомате. Каждый аватар скрывает
              скидку на услуги Central ADV, и размер её определяется случайно.
            </p>

            <ol className="mx-auto mt-7 flex max-w-xl flex-col gap-3 text-left lg:mx-0">
              {STEPS.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="font-ui border-border text-foreground flex size-6 shrink-0 items-center justify-center rounded-md border text-xs">
                    {i + 1}
                  </span>
                  <span className="text-muted-foreground text-[15px] leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>

            <AnimatePresence>
              {discount !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  role="status"
                  className="border-border bg-card mx-auto mt-8 max-w-xl rounded-2xl border p-5 text-left lg:mx-0"
                >
                  <p className="font-display text-2xl text-balance sm:text-3xl">
                    Поздравляем! Ваша скидка {discount}%
                  </p>
                  <p className="text-muted-foreground mt-2 text-[15px] leading-relaxed text-pretty">
                    Сделайте скриншот этого экрана и пришлите его на почту или
                    прикрепите к заявке. Менеджер применит скидку к вашей кампании.
                  </p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <Button asChild className="btn-squared">
                      <Link href="/#brief">Оставить заявку</Link>
                    </Button>
                    <Button variant="outline" className="btn-squared" onClick={replay}>
                      Сыграть ещё раз
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mx-auto flex w-full justify-center [--clawcap-accent:var(--foreground)] [--clawcap-action:#2a5bff] [--clawcap-bg:var(--card)] [--clawcap-ink:var(--foreground)] [--clawcap-muted:var(--muted-foreground)]">
            {mounted ? (
              <ClawCaptcha key={round} onVerify={onVerify} />
            ) : (
              <div className="bg-card h-[640px] w-full max-w-[440px] rounded-[44px]" aria-hidden />
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
