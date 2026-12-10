"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PrintButton({ className }: { className?: string }) {
  return (
    <Button
      type="button"
      size="lg"
      onClick={() => window.print()}
      className={className}
    >
      <Download aria-hidden />
      Скачать PDF
    </Button>
  );
}
