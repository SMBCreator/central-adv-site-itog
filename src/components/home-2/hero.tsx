"use client";

import { useEffect, useState } from "react";

import { ArrowRight, BadgeCheck } from "lucide-react";
import { motion, type Variants } from "motion/react";
import { useTheme } from "next-themes";

import AnimatedGradient from "@/components/animated-gradient";
import { HeroGridBackdrop } from "@/components/blocks/hero-grid-backdrop";
import { HeroLogoMarquee } from "@/components/blocks/hero-logo-marquee";
import { BriefChat } from "@/components/home-2/brief-chat";
import { Button } from "@/components/ui/button";
import { openSupport } from "@/lib/chat-events";

const GRID_COLORS = {
  light: {
    line: "rgba(10, 10, 10, 0.055)",
    hoverFill: "rgba(10, 10, 10, 0.03)",
    hoverStroke: "rgba(10, 10, 10, 0.14)",
  },
  dark: {
    line: "rgba(242, 242, 240, 0.06)",
    hoverFill: "rgba(242, 242, 240, 0.035)",
    hoverStroke: "rgba(242, 242, 240, 0.16)",
  },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export function HeroGradient() {
  return (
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
  );
}

export function HeroV2() {
  const { resolvedTheme } = useTheme();
  const [desktop, setDesktop] = useState<boolean | null>(null);
  const [briefPulse, setBriefPulse] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const gridColors =
    resolvedTheme === "dark" ? GRID_COLORS.dark : GRID_COLORS.light;

  return (
    <section className="relative overflow-hidden">
      <HeroGridBackdrop colors={gridColors} />

      <div className="relative container flex min-h-svh flex-col gap-6 pt-24 pb-6 lg:pt-28 xl:max-w-[1440px]!">
        <div className="relative isolate grid flex-1 gap-8 lg:grid-cols-2 lg:gap-6 lg:overflow-hidden lg:rounded-3xl lg:bg-[#2a5bff] lg:p-8 xl:p-12">
          {desktop === true && <HeroGradient />}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="relative isolate flex min-w-0 flex-col justify-center overflow-hidden rounded-3xl bg-[#2a5bff] px-5 py-10 text-white sm:px-10 sm:py-14 lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0 lg:pr-8"
          >
            {desktop === false && <HeroGradient />}
            <motion.p
              variants={rise}
              className="font-ui flex items-center gap-2 text-[13px] text-white/75"
            >
              <BadgeCheck className="size-4 text-white" aria-hidden />
              Нам доверяют 50+ брендов
            </motion.p>

            <motion.h1
              variants={rise}
              className="hero-title mt-5 text-[22px] leading-[1.1] text-balance min-[400px]:text-[26px] sm:text-[38px] lg:text-[34px] lg:leading-none xl:text-[42px]"
            >
              Эксперты <span className="text-white/60">в&nbsp;области</span>{" "}
              {"Programmatic\u2011рекламы"}{" "}
              <span className="text-white/60">и</span> {"AdTech\u2011решений"}
            </motion.h1>

            <motion.p
              variants={rise}
              className="font-medeo mt-6 max-w-md text-white/80 text-base leading-relaxed text-pretty"
            >
              Технологии, экспертиза и персональный подход для достижения ваших
              целей в digital-маркетинге.
            </motion.p>

            <motion.div
              variants={rise}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Button
                asChild
                size="lg"
                className="font-medeo btn-squared h-12 bg-white px-7 text-black hover:bg-white/90"
              >
                <a href="#brief" onClick={() => setBriefPulse((n) => n + 1)}>
                  Заполнить бриф
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="font-medeo btn-squared h-12 border-white/25 bg-white/10 px-7 text-white backdrop-blur-md hover:bg-white/20 hover:text-white"
              >
                <button type="button" onClick={openSupport}>
                  Обсудить проект
                  <ArrowRight aria-hidden />
                </button>
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            id="brief"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="relative isolate flex scroll-mt-24 items-center justify-center rounded-3xl px-0 py-3 sm:px-6 sm:py-10 lg:p-0"
          >
            <div className="relative w-full max-w-[27rem]">
              {briefPulse > 0 &&
                [0, 0.18].map((delay) => (
                  <motion.span
                    key={`${briefPulse}-${delay}`}
                    aria-hidden
                    initial={{ opacity: 0.55, scale: 1 }}
                    animate={{ opacity: 0, scale: 1.14 }}
                    transition={{ duration: 1.1, delay, ease: "easeOut" }}
                    className="border-foreground/50 pointer-events-none absolute inset-0 hidden rounded-3xl border-2 sm:block"
                  />
                ))}
              <BriefChat />
            </div>
          </motion.div>
        </div>

        <HeroLogoMarquee />
      </div>
    </section>
  );
}
