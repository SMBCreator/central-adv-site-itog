"use client";

import { useEffect, useState } from "react";

export type ViewportFrame = { top: number; height: number };

/**
 * Tracks the area of the screen that is actually visible, i.e. what is left
 * when a mobile keyboard is open, so fixed overlays can stay above it instead
 * of being pushed off-screen or dragging the page along.
 */
export function useVisualViewportFrame(active: boolean): ViewportFrame | null {
  const [frame, setFrame] = useState<ViewportFrame | null>(null);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) {
      setFrame(null);
      return;
    }
    const update = () => setFrame({ top: viewport.offsetTop, height: viewport.height });
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [active]);

  return frame;
}
