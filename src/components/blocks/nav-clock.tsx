"use client";

import { useSyncExternalStore } from "react";

const formatter = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Moscow",
});

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 5000);
  return () => window.clearInterval(id);
};

const getSnapshot = () => formatter.format(new Date());
const getServerSnapshot = () => "--:--";

export function NavClock() {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <span
      className="flex h-9 items-center gap-1 px-1.5 text-[13px] tabular-nums opacity-70"
      aria-label={`Московское время ${time}`}
    >
      <time suppressHydrationWarning>{time}</time>
      <span className="text-[10px] tracking-[0.18em] opacity-60" aria-hidden>
        MSK
      </span>
    </span>
  );
}
