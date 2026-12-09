"use client";

import { useEffect, useRef } from "react";

const CELL = 44;
const SPEED = 0.25;
const LINE = "rgba(23, 23, 23, 0.07)";
const HOVER_FILL = "rgba(23, 23, 23, 0.035)";
const HOVER_STROKE = "rgba(23, 23, 23, 0.16)";

const wrap = (v: number) => -(((v % CELL) + CELL) % CELL);

type GridColors = { line?: string; hoverFill?: string; hoverStroke?: string };

export function HeroGridBackdrop({
  colors,
  className,
}: { colors?: GridColors; className?: string } = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const line = colors?.line ?? LINE;
  const hoverFill = colors?.hoverFill ?? HOVER_FILL;
  const hoverStroke = colors?.hoverStroke ?? HOVER_STROKE;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const offset = { x: 0, y: 0 };
    let pointer: { x: number; y: number } | null = null;
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      if (!reduceMotion) {
        offset.x += SPEED;
        offset.y += SPEED;
      }
      const ox = wrap(-offset.x);
      const oy = wrap(-offset.y);
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = ox; x < width + CELL; x += CELL) {
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, height);
      }
      for (let y = oy; y < height + CELL; y += CELL) {
        ctx.moveTo(0, Math.round(y) + 0.5);
        ctx.lineTo(width, Math.round(y) + 0.5);
      }
      ctx.stroke();

      if (pointer) {
        const cx = ox + Math.floor((pointer.x - ox) / CELL) * CELL;
        const cy = oy + Math.floor((pointer.y - oy) / CELL) * CELL;
        ctx.fillStyle = hoverFill;
        ctx.fillRect(cx, cy, CELL, CELL);
        ctx.strokeStyle = hoverStroke;
        ctx.strokeRect(
          Math.round(cx) + 0.5,
          Math.round(cy) + 0.5,
          CELL - 1,
          CELL - 1,
        );
      }

      if (visible) raf = requestAnimationFrame(draw);
    };

    // Listen on the section, not the canvas, so hero content stays clickable.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => {
      pointer = null;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [line, hoverFill, hoverStroke]);

  return (
    <div
      aria-hidden="true"
      className={className ?? "pointer-events-none absolute inset-0"}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
