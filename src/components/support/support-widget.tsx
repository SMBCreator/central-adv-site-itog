"use client";

import { useEffect, useRef, useState } from "react";

import { AnimatePresence, motion } from "motion/react";

import { BriefDialog } from "@/components/home-2/brief-dialog";
import { CookieNotice } from "@/components/support/cookie-notice";
import { SupportChat } from "@/components/support/support-chat";
import { useSupportThread } from "@/components/support/use-support-thread";
import { SupportMascot } from "@/components/support/support-mascot";
import { useVisualViewportFrame } from "@/lib/use-visual-viewport-frame";

export function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [panelCenter, setPanelCenter] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [mobile, setMobile] = useState(false);
  const thread = useSupportThread(open);
  const frame = useVisualViewportFrame(open && mobile);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onOpenRequest = () => {
      setOpen(true);
      setPulse((n) => n + 1);
    };
    window.addEventListener("support:open", onOpenRequest);
    return () => window.removeEventListener("support:open", onOpenRequest);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const sync = () => setMobile(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!open || !mobile) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, mobile]);

  useEffect(() => {
    if (!open) {
      setPanelCenter(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() => {
      const r = panelRef.current?.getBoundingClientRect();
      if (r) setPanelCenter({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      panelRef.current?.querySelector("textarea")?.focus({ preventScroll: true });
    });
    return () => {
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
    };
  }, [open]);

  return (
    <>
    <BriefDialog />
    <CookieNotice />
    <div
      className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 max-sm:left-4 sm:right-6 sm:bottom-6"
      style={
        mobile && open && frame
          ? { top: frame.top, height: frame.height, bottom: "auto", left: 0, right: 0, padding: 12, justifyContent: "flex-end" }
          : undefined
      }
    >
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id="support-chat"
            role="dialog"
            aria-label="Чат поддержки"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: "bottom right",
              ...(mobile && frame
                ? { height: `min(32rem, ${Math.max(frame.height - 24, 200)}px)` }
                : null),
            }}
            className="relative w-full sm:w-[22rem]"
          >
            {pulse > 0 && (
              <>
                {[0, 0.18].map((delay) => (
                  <motion.span
                    key={`panel-${pulse}-${delay}`}
                    aria-hidden
                    initial={{ opacity: 0.55, scale: 1 }}
                    animate={{ opacity: 0, scale: 1.14 }}
                    transition={{ duration: 1.1, delay, ease: "easeOut" }}
                    className="border-foreground/50 pointer-events-none absolute inset-0 hidden rounded-[1.75rem] border-2 sm:block"
                  />
                ))}
              </>
            )}
            <SupportChat
              thread={thread}
              onClose={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="support-chat"
        aria-label={open ? "Закрыть чат поддержки" : "Открыть чат поддержки"}
        className={`focus-visible:ring-ring/50 relative rounded-full shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] transition-transform duration-200 outline-none hover:scale-105 focus-visible:ring-4 active:scale-95 ${open ? "max-sm:hidden" : ""}`}
      >
        {thread.unread > 0 && !open && (
          <span
            role="status"
            aria-label="Новый ответ менеджера"
            className="bg-destructive ring-background absolute top-0 right-0 z-10 size-3.5 rounded-full ring-2"
          />
        )}
        {pulse > 0 && (
          <motion.span
            key={`avatar-${pulse}`}
            aria-hidden
            initial={{ opacity: 0.5, scale: 1 }}
            animate={{ opacity: 0, scale: 1.9 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="bg-foreground/30 pointer-events-none absolute inset-0 hidden rounded-full sm:block"
          />
        )}
        <SupportMascot className="size-14 sm:size-16" lookAt={panelCenter} />
      </button>
    </div>
    </>
  );
}
