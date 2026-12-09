"use client";

import { useEffect, useRef, useState } from "react";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { BriefChat } from "@/components/home-2/brief-chat";
import { useVisualViewportFrame } from "@/lib/use-visual-viewport-frame";

export function BriefDialog() {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState("");
  const [session, setSession] = useState(0);
  const frame = useVisualViewportFrame(open);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onOpen = (event: Event) => {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      setPreset(String((event as CustomEvent<string>).detail ?? ""));
      setSession((n) => n + 1);
      setOpen(true);
    };
    window.addEventListener("brief:open", onOpen);
    return () => window.removeEventListener("brief:open", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() =>
      panelRef.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }),
    );
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
      returnFocusRef.current?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          style={frame ? { top: frame.top, height: frame.height, bottom: "auto" } : undefined}
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Заявка в Central ADV"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[27rem]"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Закрыть"
              className="bg-card text-foreground focus-visible:ring-ring/50 absolute -top-2 -right-2 z-20 flex size-9 items-center justify-center rounded-full border shadow-md outline-none focus-visible:ring-4 sm:-top-3 sm:-right-3"
            >
              <X className="size-4" aria-hidden />
            </button>
            <BriefChat key={session} source="popup_chat" preset={preset} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
