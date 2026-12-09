"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";

import { createPortal } from "react-dom";

import { Check } from "lucide-react";

import { EMAIL } from "@/lib/social-links";

/** Copies the company email to the clipboard and shows a short confirmation. */
export function CopyEmailButton({ onClick, ...props }: ComponentProps<"button">) {
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setMounted(true);
    return () => clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const input = document.createElement("input");
      input.value = EMAIL;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 6000);
  };

  return (
    <>
      <button
        type="button"
        {...props}
        onClick={(event) => {
          onClick?.(event);
          void copy();
        }}
      />
      {mounted &&
        createPortal(
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[110] flex justify-center px-4"
      >
        {visible && (
          <p className="bg-foreground text-background pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl px-4 py-3 text-sm leading-snug shadow-lg">
            <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              Адрес почты скопирован ({EMAIL}). Вы можете написать нам с любого
              почтового агента: в поле «Кому» нажмите «Вставить».
            </span>
          </p>
        )}
      </div>,
          document.body,
        )}
    </>
  );
}
