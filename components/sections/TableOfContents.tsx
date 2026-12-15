"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type Entry = { title: string; url: string };

/** "On this page" for a case study, with the section you're reading marked. */
export function TableOfContents({
  entries,
  className,
  inline = false,
}: {
  entries: Entry[];
  className?: string;
  /** A single wrapping row instead of a vertical list. */
  inline?: boolean;
}) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const e of entries) {
        const el = document.getElementById(e.url.slice(1));
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.3) current = e.url;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [entries]);

  if (entries.length < 2) return null;

  if (inline) {
    return (
      <nav aria-label="On this page" className={className}>
        <p aria-hidden className="text-meta text-graphite">
          On this page
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {entries.map((e) => (
            <li key={e.url}>
              <a href={e.url} className="text-ink link">
                {e.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="On this page" className={className}>
      <p aria-hidden className="text-meta text-graphite">
        On this page
      </p>
      <ul className="mt-3 border-l border-rule">
        {entries.map((e) => (
          <li key={e.url}>
            <a
              href={e.url}
              aria-current={active === e.url ? "location" : undefined}
              className={cn(
                "-ml-px block border-l py-1 pl-3 text-meta text-graphite transition-colors hover:text-ink",
                active === e.url ? "border-ink font-semibold text-ink" : "border-transparent",
              )}
            >
              {e.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
