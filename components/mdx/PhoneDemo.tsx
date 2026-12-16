"use client";

import { Maximize2, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/components/experience/hooks";
import { cn } from "@/lib/utils";

/** An app that runs in the browser, from public/apps (built by the scripts in /playground). */
export type LiveApp = {
  src: string;
  /** The status bar's colour, so it blends into the app. */
  bar: string;
  barText: "light" | "dark";
  /** One button per way in, e.g. as a teacher or as a student. */
  starts: { label: string; query?: string }[];
  note?: string;
};

type PhoneDemoProps = {
  src: string;
  poster: string;
  /** What the recording shows, for screen readers. */
  label: string;
  title: string;
  caption?: string;
  app?: LiveApp;
  className?: string;
};

// The phone's screen in CSS pixels. Apps are laid out at this size, then scaled into the frame.
const SCREEN = { width: 390, height: 882, bar: 34 };

function StatusBar({ app }: { app: LiveApp }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" }));
    tick();
    const timer = setInterval(tick, 10_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div
      aria-hidden
      className="flex items-center justify-between px-7 text-[15px] font-semibold"
      style={{
        height: SCREEN.bar,
        background: app.bar,
        color: app.barText === "light" ? "#fff" : "#111",
      }}
    >
      <span>{time}</span>
      <svg viewBox="0 0 44 14" className="h-3.5" fill="currentColor">
        <rect x="0" y="8" width="3" height="6" rx="1" />
        <rect x="5" y="5" width="3" height="9" rx="1" />
        <rect x="10" y="2" width="3" height="12" rx="1" />
        <rect
          x="19.7"
          y="1.7"
          width="20.6"
          height="10.6"
          rx="3"
          fill="none"
          stroke="currentColor"
        />
        <rect x="21.5" y="3.5" width="14" height="7" rx="1.5" />
        <rect x="41.4" y="5" width="1.8" height="4" rx="0.9" />
      </svg>
    </div>
  );
}

/**
 * An app in a phone frame. It opens as a muted, looping screen recording (a still one if the
 * visitor prefers reduced motion). With `app`, its buttons swap the recording for the real
 * thing, running in the same phone; on small screens it opens full screen instead.
 */
export function PhoneDemo({ src, poster, label, title, caption, app, className }: PhoneDemoProps) {
  const video = useRef<HTMLVideoElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const [scale, setScale] = useState(0.74);
  /** The running app: which way in, and a number that changes to restart it. */
  const [live, setLive] = useState<{ url: string; run: number; full: boolean } | null>(null);

  useEffect(() => {
    if (!reduced && !live) video.current?.play().catch(() => {});
  }, [reduced, live]);

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setScale(el.clientWidth / SCREEN.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const start = (query?: string) => {
    if (!app) return;
    const full = window.innerWidth < 640;
    setLive({ url: query ? `${app.src}?${query}` : app.src, run: 1, full });
    if (full) dialog.current?.showModal();
  };
  const close = useCallback(() => {
    dialog.current?.close();
    setLive(null);
  }, []);
  const restart = () => setLive((l) => l && { ...l, run: l.run + 1 });

  const frame = live && (
    <iframe
      key={live.run}
      src={live.url}
      title={`${title}, running live`}
      allow="camera; microphone; clipboard-write; autoplay"
      className="block w-full flex-1 border-0"
    />
  );
  const tool =
    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-meta font-semibold text-graphite transition-colors hover:bg-paper-raised hover:text-ink";

  return (
    <figure id="try" className={cn("mx-auto w-[min(19rem,80vw)] scroll-mt-28", className)}>
      <div className="relative rounded-[2.4rem] bg-black p-2 shadow-[0_28px_50px_-30px_rgb(17_17_17/0.7)]">
        <div
          ref={screen}
          className="relative isolate aspect-[390/882] w-full overflow-hidden rounded-[1.95rem] bg-[#222]"
        >
          {app && live && !live.full ? (
            <div
              className="flex origin-top-left flex-col"
              style={{
                width: SCREEN.width,
                height: SCREEN.height,
                transform: `scale(${scale})`,
                background: app.bar,
              }}
            >
              <StatusBar app={app} />
              {frame}
            </div>
          ) : (
            <>
              <video
                ref={video}
                src={src}
                poster={poster}
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={label}
                className="absolute inset-0 size-full object-cover"
              />
              {app && (
                <div className="absolute inset-x-0 bottom-0 grid gap-2 bg-linear-to-t from-black/90 via-black/65 to-transparent px-5 pt-20 pb-6">
                  {app.starts.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => start(s.query)}
                      className="rounded-full bg-lime px-4 py-3 text-center font-bold text-black transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {app && live && !live.full ? (
        <div className="mt-3 flex justify-center gap-1">
          <button type="button" onClick={restart} className={tool}>
            <RotateCcw className="size-3.5" aria-hidden /> Restart
          </button>
          <a href={live.url} target="_blank" rel="noopener" className={tool}>
            <Maximize2 className="size-3.5" aria-hidden /> Full size
          </a>
          <button type="button" onClick={close} className={tool}>
            <X className="size-3.5" aria-hidden /> Close
          </button>
        </div>
      ) : (
        caption && (
          <figcaption className="mt-3 text-center text-meta text-graphite">{caption}</figcaption>
        )
      )}
      {app?.note && <p className="mt-2 text-center text-meta text-graphite">{app.note}</p>}

      {app && (
        <dialog
          ref={dialog}
          onClose={() => setLive(null)}
          aria-label={`${title}, running live`}
          className="m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white"
        >
          {live?.full && (
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between gap-4 px-4 py-2">
                <p className="truncate font-display text-sm font-black uppercase">{title}</p>
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-meta font-bold text-black"
                >
                  <X className="size-4" aria-hidden /> Close
                </button>
              </div>
              {frame}
            </div>
          )}
        </dialog>
      )}
    </figure>
  );
}
