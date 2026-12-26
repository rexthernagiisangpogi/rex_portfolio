/*
 * A small Rexther riding the logo: the face is from his portrait, the body is drawn. Everything
 * is in the logo's own coordinates (see RexMark), so the seat follows the slope of its neck and
 * the hand rests on its head. The white edge keeps him clear of both the logo and the dark ground.
 */
const SUIT = "#2b4a8c";
const SUIT_DARK = "#1d3568";
const SKIN = "#b5774f";

const TORSO =
  "M44 44C38 2 42 -50 60 -74C76 -90 116 -90 130 -72C138 -44 134 -4 128 16C104 34 70 46 44 44Z";
const LEG =
  "M50 44C54 16 94 4 118 16L152 48C165 61 165 74 158 90L136 142L104 129L121 84L98 74C72 80 48 70 50 44Z";
const SHOE =
  "M104 127L137 140C152 146 164 154 164 166C164 171 160 173 155 172L98 160C93 158 93 154 95 149Z";
const ARM =
  "M54 -58C66 -70 82 -64 88 -50L108 -19L168 -27L172 -3L104 9C94 10 87 6 82 -2L54 -36C49 -44 49 -52 54 -58Z";
const HAND = "M167 -29C182 -33 198 -26 200 -14C201 -2 186 4 171 -1Z";

/** Where he sits: his upper body leans around this point. */
export const RIDER_SEAT = { x: 88, y: 34 } as const;

export function Rider() {
  return (
    <g data-rider>
      <g data-part="rider">
        <path d={TORSO} fill={SUIT} stroke="#fff" strokeWidth={18} strokeLinejoin="round" />
        <image href="/images/me/rider-head.webp" x={26} y={-244} width={158} height={206} />
        <path d={TORSO} fill={SUIT} />
        {/* Shirt, collar and tie. */}
        <path d="M78 -86L104 -70L128 -84L130 -58L116 2Z" fill="#fff" />
        <path d="M98 -70L112 -70L117 -20L113 0L104 -22Z" fill={SUIT_DARK} />
      </g>
      <g stroke="#fff" strokeWidth={18} strokeLinejoin="round">
        <path d={LEG} />
        <path d={SHOE} />
      </g>
      <path d={SHOE} fill="#111" />
      <path d={LEG} fill={SUIT} />
      <g data-part="rider-arm">
        <path d={ARM + HAND} stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
        <path d={HAND} fill={SKIN} />
        <path d={ARM} fill={SUIT_DARK} />
      </g>
    </g>
  );
}
