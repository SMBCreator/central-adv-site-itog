"use client";

import { useEffect, useState } from "react";

import { motion, type Variants } from "motion/react";

import { AboutStats } from "@/components/about/about-stats";
import { HeroLogoMarquee } from "@/components/blocks/hero-logo-marquee";
import { ThemedGridBackdrop } from "@/components/blocks/themed-grid-backdrop";
import { HeroGradient } from "@/components/home-2/hero";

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

export function AboutHero() {
  const [desktop, setDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <section className="relative overflow-hidden">
      <ThemedGridBackdrop />

      <div className="relative container flex flex-col gap-6 pt-24 pb-6 lg:pt-28 xl:max-w-[1440px]!">
        <div className="relative isolate grid items-center gap-8 lg:grid-cols-2 lg:gap-6 lg:overflow-hidden lg:rounded-3xl lg:bg-[#2a5bff] lg:p-8 xl:p-12">
          {desktop === true && <HeroGradient />}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="relative isolate flex min-w-0 flex-col justify-center overflow-hidden rounded-3xl bg-[#2a5bff] px-5 py-10 text-white sm:px-10 sm:py-14 lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0 lg:pr-8"
          >
            {desktop === false && <HeroGradient />}
            <motion.p variants={rise} className="font-ui text-[13px] text-white/75">
              О нас
            </motion.p>

            <motion.h1
              variants={rise}
              className="hero-title mt-5 text-[22px] leading-[1.1] text-balance min-[400px]:text-[26px] sm:text-[38px] lg:text-[34px] lg:leading-none xl:text-[42px]"
            >
              Эксперты <span className="text-white/60">в&nbsp;области</span>{" "}
              {"Programmatic\u2011рекламы"} <span className="text-white/60">и</span>{" "}
              {"AdTech\u2011решений"}
            </motion.h1>

            <motion.p
              variants={rise}
              className="font-medeo mt-6 max-w-md text-base leading-relaxed text-pretty text-white/80"
            >
              Специализируемся на автоматизированной закупке рекламы, создании
              инновационных технологий для эффективного медиапланирования и
              аналитики digital-кампаний.
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="relative isolate"
          >
            <AboutStats />
          </motion.div>
        </div>

        <HeroLogoMarquee />
      </div>
    </section>
  );
}
