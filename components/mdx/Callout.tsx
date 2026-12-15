import type { ReactNode } from "react";

/** A short aside in a case study: a goal, a key insight, a result. */
export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="rounded-r-md border-l-[6px] border-lime bg-paper-raised py-5 pr-6 pl-6">
      {title && <p className="mb-2 text-meta font-bold">{title}</p>}
      <div className="text-lede leading-snug [&>p+p]:mt-3">{children}</div>
    </aside>
  );
}
