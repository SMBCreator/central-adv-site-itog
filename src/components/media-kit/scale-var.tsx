"use client";

import { useEffect } from "react";

export function ScaleVar() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".mk-root");
    if (!root) return;
    const update = () =>
      root.style.setProperty("--mk-scale", String(root.clientWidth / 1920));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  return null;
}
