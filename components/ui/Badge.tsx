import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** A status marker: a dot plus a short label. */
const badgeVariants = cva("inline-flex items-center gap-2 text-meta", {
  variants: {
    tone: {
      live: "text-ink before:size-2.5 before:rounded-full before:border-[1.5px] before:border-ink before:bg-lime before:content-['']",
      muted: "text-graphite before:size-2.5 before:rounded-full before:bg-rule before:content-['']",
    },
  },
  defaultVariants: { tone: "live" },
});

export type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
