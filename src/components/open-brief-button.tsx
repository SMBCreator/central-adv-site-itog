"use client";

import type { ComponentProps } from "react";

import { openBrief } from "@/lib/chat-events";

/** Plain button that opens the brief popup; forwards props so it works inside `Button asChild`. */
export function OpenBriefButton({
  onClick,
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        openBrief();
      }}
    />
  );
}
