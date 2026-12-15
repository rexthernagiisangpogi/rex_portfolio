"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/components/experience/hooks";
import { cn } from "@/lib/utils";

type PhoneDemoProps = {
  src: string;
  poster: string;
  /** What the recording shows, for screen readers. */
  label: string;
  caption?: string;
  className?: string;
};

/**
 * A screen recording of an app, in a phone frame. It plays muted on a loop, unless the visitor
 * prefers reduced motion; the button pauses and resumes it.
 */
export function PhoneDemo({ src, poster, label, caption, className }: PhoneDemoProps) {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!reduced) video.current?.play().catch(() => {});
  }, [reduced]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <figure className={cn("mx-auto w-[min(15rem,68vw)]", className)}>
      <div className="relative rounded-[2.1rem] bg-black p-2 shadow-[0_28px_50px_-30px_rgb(17_17_17/0.7)]">
        <video
          ref={video}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="block aspect-[368/832] w-full rounded-[1.65rem] bg-[#222] object-cover"
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause the recording" : "Play the recording"}
          className="absolute right-4 bottom-4 grid size-10 place-items-center rounded-full bg-white/90 text-black backdrop-blur-sm transition-colors hover:bg-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
        >
          {playing ? (
            <Pause className="size-4" aria-hidden />
          ) : (
            <Play className="size-4" aria-hidden />
          )}
        </button>
      </div>
      {caption && (
        <figcaption className="mt-3 text-center text-meta text-graphite">{caption}</figcaption>
      )}
    </figure>
  );
}
