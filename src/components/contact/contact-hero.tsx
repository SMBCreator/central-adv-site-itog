"use client";

import { useEffect, useState } from "react";

import { Mail, Send } from "lucide-react";
import { motion, type Variants } from "motion/react";

import { ThemedGridBackdrop } from "@/components/blocks/themed-grid-backdrop";
import { BriefChat } from "@/components/home-2/brief-chat";
import { HeroGradient } from "@/components/home-2/hero";
import { TELEGRAM_URL } from "@/lib/chat-flow.config";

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

export function ContactHero() {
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

      <div className="relative container pt-24 pb-6 lg:pt-28 xl:max-w-[1440px]!">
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
              Контакты
            </motion.p>

            <motion.h1
              variants={rise}
              className="hero-title mt-5 text-[22px] leading-[1.1] text-balance min-[400px]:text-[26px] sm:text-[38px] lg:text-[34px] lg:leading-none xl:text-[42px]"
            >
              Расскажите о задаче <span className="text-white/60">и&nbsp;мы</span>{" "}
              подготовим план кампании
            </motion.h1>

            <motion.p
              variants={rise}
              className="font-medeo mt-6 max-w-md text-base leading-relaxed text-pretty text-white/80"
            >
              Ответьте на пять коротких вопросов в чате, и менеджер Central ADV
              свяжется с вами в рабочее время. Или позвоните в офис ниже.
            </motion.p>

            <motion.ul
              variants={rise}
              className="font-medeo mt-8 flex flex-col gap-3 text-[15px] sm:flex-row sm:flex-wrap sm:gap-x-8"
            >
              <li>
                <a
                  href="mailto:info@central-adv.com"
                  className="inline-flex items-center gap-2 text-white transition-opacity hover:opacity-75"
                >
                  <Mail className="size-4 text-white/70" aria-hidden />
                  info@central-adv.com
                </a>
              </li>
              <li>
                <a
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-white transition-opacity hover:opacity-75"
                >
                  <Send className="size-4 text-white/70" aria-hidden />
                  Telegram
                </a>
              </li>
            </motion.ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="relative isolate flex items-center justify-center rounded-3xl px-0 py-3 sm:px-6 sm:py-10 lg:p-0"
          >
            <BriefChat source="hero_chat" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
