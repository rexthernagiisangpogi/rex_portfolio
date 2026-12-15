import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** A small pill label for tools and skills. */
export function Tag({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-paper-raised px-3 py-1 text-meta",
        className,
      )}
      {...props}
    />
  );
}
