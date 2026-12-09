import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const DEPTH = 28;
const SHRINK = 0.2;

const layers = Array.from({ length: DEPTH - 1 }, (_, i) => {
  const z = i + 1;
  return `translateZ(${z}px) scale(${1 - (z / DEPTH) * SHRINK})`;
});

type LaunchKeycapProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string };

export const LaunchKeycap = forwardRef<HTMLButtonElement, LaunchKeycapProps>(
  ({ label, className, ...props }, ref) => (
    <div className={cn("keycap-scene", className)}>
      <button ref={ref} type="button" className="keycap" {...props}>
        <span className="keycap-socket" aria-hidden="true" />
        <span className="keycap-extrusion" aria-hidden="true">
          {layers.map((transform) => (
            <span key={transform} className="keycap-layer" style={{ transform }} />
          ))}
          <span
            className="keycap-top font-display"
            style={{ transform: `translateZ(${DEPTH}px) scale(${1 - SHRINK})` }}
          >
            {label}
          </span>
        </span>
        <span className="sr-only">{label}</span>
      </button>
    </div>
  ),
);
LaunchKeycap.displayName = "LaunchKeycap";
