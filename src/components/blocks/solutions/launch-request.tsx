"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { createPortal } from "react-dom";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, X } from "lucide-react";

import { sendLeadRequest } from "@/app/actions/lead";
import { LEAD_GOALS, type LeadGoal } from "@/lib/lead-goals";
import { LaunchKeycap } from "@/components/blocks/solutions/launch-keycap";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useVisualViewportFrame } from "@/lib/use-visual-viewport-frame";

type Status = "idle" | "sending" | "sent";

export const LaunchRequest = ({ modal = false }: { modal?: boolean }) => {
  const [open, setOpen] = useState(false);
  const frame = useVisualViewportFrame(open && modal);
  const [mounted, setMounted] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const reduceMotion = useReducedMotion() ?? false;

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (target === panelWrapRef.current) return setOpen(false);
      if (!wrapRef.current?.contains(target) && !panelWrapRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    const raf = requestAnimationFrame(() =>
      wrapRef.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }),
    );
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      cancelAnimationFrame(raf);
    };
  }, [open]);

  const panel = (
    <AnimatePresence>
      {open && (
        <motion.div
          id={panelId}
          role="dialog"
          aria-label="Заявка на запуск кампании"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.92, rotate: -2 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 30, mass: 0.8 }}
          className={cn(
            "pointer-events-auto w-full max-w-[22rem] origin-center",
            modal ? "max-h-full overflow-y-auto rounded-2xl" : "lg:origin-top-right",
          )}
        >
          <LeadForm onClose={close} />
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div ref={wrapRef} className="relative">
      <LaunchKeycap
        ref={triggerRef}
        label="Запуск"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      />

      {modal ? (
        mounted &&
        createPortal(
          <div className="home-2 contents">
          <div
            ref={panelWrapRef}
            style={frame ? { top: frame.top, height: frame.height, bottom: "auto" } : undefined}
            className={cn(
              "fixed inset-0 z-[100] flex items-center justify-center p-4",
              open ? "pointer-events-auto bg-black/40" : "pointer-events-none",
            )}
          >
            {panel}
          </div>
          </div>,
          document.body,
        )
      ) : (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center p-4 lg:absolute lg:inset-auto lg:top-[calc(100%-0.5rem)] lg:right-0 lg:block lg:w-[22rem] lg:p-0">
          {panel}
        </div>
      )}
    </div>
  );
};

const fieldClass =
  "font-ui bg-background placeholder:text-muted-foreground focus-visible:ring-ring/50 h-10 w-full rounded-xl border px-3 text-base outline-none sm:text-sm transition-shadow focus-visible:ring-2 aria-[invalid=true]:border-destructive";

export const MediaKitDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [mounted, setMounted] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;
  const panelId = useId();
  const frame = useVisualViewportFrame(open);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <div className="home-2 contents">
    <div
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
      style={frame ? { top: frame.top, height: frame.height, bottom: "auto" } : undefined}
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center p-4",
        open ? "pointer-events-auto bg-black/40" : "pointer-events-none",
      )}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-label="Запрос медиа кита"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 30, mass: 0.8 }}
            className="pointer-events-auto max-h-full w-full max-w-[22rem] origin-center overflow-y-auto rounded-2xl"
          >
            <LeadForm onClose={onClose} variant="media-kit" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </div>,
    document.body,
  );
};

const LeadForm = ({
  onClose,
  variant = "launch",
}: {
  onClose: () => void;
  variant?: "launch" | "media-kit";
}) => {
  const isMediaKit = variant === "media-kit";
  const [goal, setGoal] = useState<LeadGoal | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const ids = useId();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    if (!isMediaKit && !goal) {
      setError("Выберите задачу");
      return;
    }
    setError(null);
    setStatus("sending");
    const result = await sendLeadRequest({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      site: String(data.get("site") ?? ""),
      goal: goal ?? undefined,
      kind: isMediaKit ? "media-kit" : undefined,
    });
    if (result.ok) {
      setStatus("sent");
    } else {
      setStatus("idle");
      setError(result.error ?? "Не получилось отправить. Попробуйте ещё раз.");
    }
  };

  return (
    <div className="bg-card text-card-foreground overflow-hidden rounded-2xl border shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
      <header className="flex items-start justify-between gap-3 border-b px-4 py-3.5">
        <div>
          <h2 className="text-sm font-semibold">{isMediaKit ? "Запросить медиа кит" : "Запуск кампании"}</h2>
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Менеджер свяжется в течение часа
          </p>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Закрыть форму">
          <X />
        </Button>
      </header>

      {status === "sent" ? (
        <div className="flex flex-col items-start gap-3 px-4 py-6" role="status">
          <span className="bg-foreground text-background flex size-9 items-center justify-center rounded-full">
            <Check className="size-4" aria-hidden="true" />
          </span>
          <p className="text-sm leading-relaxed text-pretty">
            {isMediaKit
              ? "Запрос отправлен. Пришлём медиа кит на указанную почту."
              : "Заявка отправлена. Подготовим медиаплан и вернёмся с предложением."}
          </p>
          <Button variant="outline" onClick={onClose} className="mt-1">
            Закрыть
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3 p-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${ids}-name`} className="font-ui text-muted-foreground text-xs">
              Имя
            </label>
            <input id={`${ids}-name`} name="name" required maxLength={120} autoComplete="name" placeholder="Как к вам обращаться" className={fieldClass} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${ids}-email`} className="font-ui text-muted-foreground text-xs">
              Почта
            </label>
            <input id={`${ids}-email`} name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@company.ru" className={fieldClass} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${ids}-site`} className="font-ui text-muted-foreground text-xs">
              Сайт
            </label>
            <input id={`${ids}-site`} name="site" maxLength={300} autoComplete="url" inputMode="url" placeholder="company.ru" className={fieldClass} />
          </div>

          {!isMediaKit && (
          <fieldset className="flex flex-col gap-1.5">
            <legend className="font-ui text-muted-foreground mb-1.5 text-xs">Задача</legend>
            <div className="flex flex-wrap gap-1.5">
              {LEAD_GOALS.map((g) => {
                const active = g === goal;
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setGoal(g);
                      setError(null);
                    }}
                    className={cn(
                      "font-ui focus-visible:ring-ring/50 rounded-lg border px-3 py-1.5 text-left text-xs transition-colors outline-none focus-visible:ring-2",
                      active
                        ? "bg-foreground text-background border-foreground"
                        : "bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </fieldset>
          )}

          {error && (
            <p role="alert" className="text-destructive text-xs">
              {error}
            </p>
          )}

          <Button type="submit" disabled={status === "sending"} className="mt-1 w-full">
            {status === "sending" ? "Отправляем..." : isMediaKit ? "Запросить" : "Отправить"}
          </Button>
        </form>
      )}
    </div>
  );
};
