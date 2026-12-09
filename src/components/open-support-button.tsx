"use client";

import type { ComponentProps } from "react";

import { openSupport } from "@/lib/chat-events";

/** Plain button that opens the support chat; forwards props so it works inside `Button asChild`. */
export function OpenSupportButton({
  onClick,
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        openSupport();
      }}
    />
  );
}
