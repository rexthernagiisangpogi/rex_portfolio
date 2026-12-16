import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * The Rex R logo, traced from the brand board. Coordinates are in a 335 × 390 box.
 * The body and the arm are separate paths so the arm can wave; the eye is a hole, so the
 * ground shows through it on every colour.
 */
export const MARK = {
  width: 335,
  height: 390,
  eye: { x: 209.9, y: 59.9, r: 20 },
  /** The shoulder: the arm turns around this point. */
  shoulder: { x: 206, y: 272 },
} as const;

export const MARK_BODY =
  "M179.6 0L319.5 50L334.8 119.6L294.6 126.3L284.7 147.4L274.8 129.6L256.5 132.6L245.4 151L234.4 136.3L211.2 140.1L314.6 180L295 239.5L181 245.6L187.4 248.2L202.6 256.8L219 290L214.2 295L213 295.1L279.6 389.8L200 389.8L101 250.2L89.9 250.2L89.9 389.8L0 389.8L0 60.2Z";

export const MARK_ARM =
  "M180.9 245.6L181.6 246.5L184.8 247.1L187.4 248.2L238 277L238.9 276.9L270.4 251.1L274.6 249.1L278.5 248.8L280.8 249.1L283.1 250.1L287.4 253.6L292.4 254.1L296 255.1L299.5 257L304.8 261.6L306.8 264.6L308.9 269.6L310.2 278.4L309.6 280.2L307.5 282.4L306.1 282.9L303.4 282.8L303 283.1L302.4 287.4L300.6 293L298.8 296.4L296.8 297.8L293.6 297.8L291.6 296.8L290 294.8L289.6 291.5L291.9 284L291.9 279L290.9 276.4L289 274.1L286.5 271.9L283.4 270.4L281.5 271L251.8 295.2L247.4 302L243.4 304.9L239.1 306.1L234.6 305.9L231.6 304.9L214.2 295L213 295.1L200 280L188 255Z";

/** For small sizes (favicons, tiny icons): no teeth or arm, so the R stays sharp. */
export const MARK_SMALL =
  "M179.6 0L319.5 50L334.8 119.6L211.2 140.1L314.6 180L295 239.5L181 245.6L213 295.1L279.6 389.8L200 389.8L101 250.2L89.9 250.2L89.9 389.8L0 389.8L0 60.2Z";

export const MARK_EYE = "M189.9 59.9a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z";

/*
 * The logo in pieces, so its mouth can open (see the intro in components/experience/Gate.tsx).
 * The head lifts and tips back around the mouth's corner (MARK_HINGE). The nape stays put
 * behind it, so the R keeps its shape; drawn together they make the same mark as MARK_BODY.
 */
export const MARK_HINGE = { x: 211.2, y: 140.1 } as const;

export const MARK_HEAD =
  "M179.6 0L319.5 50L334.8 119.6L294.6 126.3L284.7 147.4L274.8 129.6L256.5 132.6L245.4 151L234.4 136.3L211.2 140.1L120 147L30 147L30 50.1Z";

export const MARK_JAW =
  "M0 140.1L211.2 140.1L314.6 180L295 239.5L181 245.6L187.4 248.2L202.6 256.8L219 290L214.2 295L213 295.1L279.6 389.8L200 389.8L101 250.2L89.9 250.2L89.9 389.8L0 389.8Z";

export const MARK_NAPE = "M0 60.2L150 10L172 140.1L0 140.1Z";

/* MARK_JAW cut at the hips, so the logo can run (see components/chapters/HeroName.tsx). Each leg
 * reaches up inside the torso, which hides the joint as the leg swings. */
export const MARK_TORSO =
  "M0 140.1L211.2 140.1L314.6 180L295 239.5L181 245.6L187.4 248.2L202.6 256.8L219 290L214.2 295L213 295.1L208 288L128 288L101 250.2L89.9 250.2L89.9 288L0 288Z";

export const MARK_LEG_BACK = "M0 240L89.9 240L89.9 389.8L0 389.8Z";

export const MARK_LEG_FRONT = "M101 250.2L150 232L190 262L279.6 389.8L200 389.8Z";

type RexMarkProps = ComponentProps<"svg"> & {
  /** Read out to screen readers. Leave out when text next to the mark already names it. */
  title?: string;
  /** The simplified mark for small sizes. */
  simple?: boolean;
};

/**
 * The logo in the current text colour. Inside an element with the `group` class, the arm
 * waves when that element is hovered or focused.
 */
export function RexMark({ title, simple, className, ...props }: RexMarkProps) {
  return (
    <svg
      viewBox={`0 0 ${MARK.width} ${MARK.height}`}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      className={cn("shrink-0", className)}
      {...props}
    >
      {title && <title>{title}</title>}
      <path fillRule="evenodd" d={(simple ? MARK_SMALL : MARK_BODY) + MARK_EYE} />
      {!simple && <path d={MARK_ARM} className="rex-arm" />}
    </svg>
  );
}

/**
 * A three-toed footprint with a round heel, pointing up. Rotate it with a class to point it
 * the way the trail walks.
 */
export function Footprint({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={cn("shrink-0", className)}
      {...props}
    >
      <path d="M10.1 13.8C9.9 8.8 10.6 4.6 12 .6c1.4 4 2.1 8.2 1.9 13.2Z" />
      <path
        transform="rotate(-42 12 15.6)"
        d="M10.3 14c-.2-4 .4-7.4 1.7-10.6 1.3 3.2 1.9 6.6 1.7 10.6Z"
      />
      <path
        transform="rotate(42 12 15.6)"
        d="M10.3 14c-.2-4 .4-7.4 1.7-10.6 1.3 3.2 1.9 6.6 1.7 10.6Z"
      />
      <ellipse cx="12" cy="18.2" rx="3.9" ry="4.4" />
    </svg>
  );
}
