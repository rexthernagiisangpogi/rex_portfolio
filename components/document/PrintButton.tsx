"use client";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/Button";

/** Opens the print window. The page fits whatever paper is chosen there. */
export function PrintButton() {
  return (
    <Button variant="outline" size="sm" onClick={() => window.print()}>
      <Printer aria-hidden />
      Print
    </Button>
  );
}
