import { ImageResponse } from "next/og";

import { MARK_ARM, MARK_BODY, MARK_EYE } from "@/components/ui/RexMark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The home-screen icon: the Rex R tile, lime on black. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#111111",
      }}
    >
      <svg width="103" height="120" viewBox="0 0 335 390" fill="#d8f15a">
        <path fillRule="evenodd" d={MARK_BODY + MARK_EYE} />
        <path d={MARK_ARM} />
      </svg>
    </div>,
    size,
  );
}
