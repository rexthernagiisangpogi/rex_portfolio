import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { MARK_ARM, MARK_BODY, MARK_EYE } from "@/components/ui/RexMark";
import { site } from "@/data/site";

export const alt = `${site.name}, ${site.role.toLowerCase()}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The site's typeface, so the card matches the page: wide black for the name, regular for text.
const archivoBlack = readFile(join(process.cwd(), "assets/fonts/Archivo-ExpandedBlack.woff"));
const archivoRegular = readFile(join(process.cwd(), "assets/fonts/Archivo-Regular.woff"));

/** The share card: lime like the logo board, the mark on the left, your name and statement. */
export default async function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 72,
        padding: "72px 88px",
        background: "#d8f15a",
        color: "#111111",
        fontFamily: "Archivo",
      }}
    >
      <svg width="250" height="291" viewBox="0 0 335 390" fill="#111111">
        <path fillRule="evenodd" d={MARK_BODY + MARK_EYE} />
        <path d={MARK_ARM} />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 28, flex: 1 }}>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 0.95 }}>
          {site.fullName.toUpperCase()}
        </div>
        <div style={{ fontSize: 38, lineHeight: 1.25, maxWidth: 700 }}>{site.statement}</div>
        <div style={{ fontSize: 26, color: "#4b5226" }}>{site.role}</div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Archivo", data: await archivoBlack, weight: 900, style: "normal" },
        { name: "Archivo", data: await archivoRegular, weight: 400, style: "normal" },
      ],
    },
  );
}
