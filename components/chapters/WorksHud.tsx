"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useExperienceEnabled } from "@/components/experience/Experience";
import { useActiveWork } from "@/components/experience/hooks";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export type WorkItem = {
  slug: string;
  title: string;
  tagline: string;
  year: number;
  tools: string[];
  cover: string;
  coverAlt: string;
  /** The app can be used on its project page. */
  live: boolean;
};

/**
 * The Work chapter's overlay. With the 3D scene: a list whose highlighted entry follows the
 * screen facing the camera. Without it: plain project cards.
 */
export function WorksHud({ works }: { works: WorkItem[] }) {
  const enabled = useExperienceEnabled();
  const active = useActiveWork();

  if (!enabled) {
    return (
      <div className="pointer-events-auto">
        <h2 className="section-title">Selected works</h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-3">
          {works.map((w) => (
            <li key={w.slug}>
              <Link
                href={`/projects/${w.slug}`}
                className="group block overflow-hidden panel ring-lime transition-shadow hover:ring-2"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={w.cover}
                    alt={w.coverAlt}
                    fill
                    sizes="(min-width: 640px) 30vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="font-display text-lg font-black uppercase">{w.title}</p>
                  <p className="text-graphite">{w.tagline}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const current = works[active] ?? works[0];
  return (
    <div className="pointer-events-auto w-full max-w-md rounded-lg bg-paper-raised/90 p-5 backdrop-blur-sm">
      <p className="flex justify-between label text-graphite">
        <span>
          <span className="text-lime">{String(active + 1).padStart(2, "0")}</span> of{" "}
          {String(works.length).padStart(2, "0")}
        </span>
        <span>{current.year}</span>
      </p>
      <ol className="mt-3 space-y-0.5">
        {works.map((w, i) => (
          <li key={w.slug}>
            <Link
              href={`/projects/${w.slug}`}
              aria-current={i === active ? "true" : undefined}
              className={cn(
                "flex items-baseline justify-between gap-4 py-1 font-display font-black uppercase transition-all duration-300",
                i === active ? "text-2xl text-ink" : "text-sm text-graphite hover:text-ink",
              )}
            >
              {w.title}
              {i === active && <ArrowUpRight className="size-5 shrink-0 text-lime" aria-hidden />}
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-ink">{current.tagline}</p>
      <p className="mt-1 text-meta text-graphite">{current.tools.join(", ")}</p>
      {current.live && (
        <Button asChild size="sm" className="mt-4">
          <Link href={`/projects/${current.slug}#try`}>
            Try the app<span className="sr-only">: {current.title}</span>
          </Link>
        </Button>
      )}
    </div>
  );
}
