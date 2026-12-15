"use client";

import Image from "next/image";
import { useState } from "react";

type BeforeAfterProps = {
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
  width?: number;
  height?: number;
};

/** Drag (or use arrow keys) to compare two versions of a screen. */
export function BeforeAfter({
  before,
  after,
  beforeAlt,
  afterAlt,
  width = 1600,
  height = 1000,
}: BeforeAfterProps) {
  const [split, setSplit] = useState(50);

  return (
    <figure className="breakout">
      <div className="relative overflow-hidden rounded-lg bg-paper-raised select-none">
        <Image
          src={after}
          alt={afterAlt}
          width={width}
          height={height}
          sizes="(min-width: 64rem) 64rem, 100vw"
          unoptimized={after.endsWith(".svg")}
          className="h-auto w-full"
        />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <Image
            src={before}
            alt={beforeAlt}
            width={width}
            height={height}
            sizes="(min-width: 64rem) 64rem, 100vw"
            unoptimized={before.endsWith(".svg")}
            className="h-auto w-full"
          />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-lime"
          style={{ left: `${split}%` }}
        >
          <span className="absolute top-1/2 left-1/2 size-9 -translate-1/2 rounded-full border-2 border-black bg-lime" />
        </div>
        <input
          aria-label="Compare before and after"
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-valuetext={`${split}% before, ${100 - split}% after`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="mt-3 flex justify-between text-meta text-graphite">
        <span>Before</span>
        <span>Drag to compare</span>
        <span>After</span>
      </figcaption>
    </figure>
  );
}
