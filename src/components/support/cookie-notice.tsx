"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { AnimatePresence, motion } from "motion/react";

import { Button } from "@/components/ui/button";

const STORAGE_KEY = "central-adv:cookie-ack";

export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const acknowledge = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.section
          role="region"
          aria-label="Уведомление о cookie"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="bg-card text-card-foreground fixed right-4 bottom-[5.25rem] left-4 z-40 flex flex-col gap-3 rounded-2xl border p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)] sm:right-[6.25rem] sm:bottom-6 sm:left-auto sm:max-w-[42rem] sm:flex-row sm:items-center sm:gap-5 sm:py-3.5 sm:pr-3.5 sm:pl-5"
        >
          <p className="text-[13px] leading-relaxed text-pretty">
            Мы уважаем вашу приватность и не читаем ваши мысли (пока что). А это всплывающее окно показываем,
            потому что так велят законы и правила интернета — чтобы у всех всё было ок. Подробности про cookie
            лежат в{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:no-underline">
              политике конфиденциальности
            </Link>
            .
          </p>
          <Button type="button" onClick={acknowledge} className="shrink-0 max-sm:w-full">
            Клац
          </Button>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
