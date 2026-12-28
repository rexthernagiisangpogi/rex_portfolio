import { readFile } from "node:fs/promises";
import { join } from "node:path";

import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  HorizontalPositionAlign,
  HorizontalPositionRelativeFrom,
  ImageRun,
  LevelFormat,
  Packer,
  Paragraph,
  Table,
  TabStopType,
  TextRun,
  TextWrappingType,
  VerticalPositionRelativeFrom,
  type ParagraphChild,
} from "docx";

import { cv } from "@/data/cv";
import { site } from "@/data/site";
import { getResumeLinks } from "@/lib/resume";

// What the Word resume (app/resume.docx) and Word CV (app/cv.docx) share, so the two files
// look alike.

const FONT = "Arial";
const INK = "111111";
const GREY = "555555";
// Word measures pages in twentieths of a point: 1440 is an inch.
const PAGE = { width: 12240, height: 15840 };
// The same margins as the printed PDF: 0.6 inch all round.
const MARGIN = { x: 864, y: 864 };
export const CONTENT = PAGE.width - MARGIN.x * 2;
const PHOTO = { width: 92, height: 115 };

export const text = (value: string) => new TextRun({ text: value });
export const bold = (value: string) => new TextRun({ text: value, bold: true });
export const grey = (value: string) => new TextRun({ text: value, color: GREY });

export function link(href: string, label: string) {
  return new ExternalHyperlink({ link: href, children: [grey(label)] });
}

/** Puts " | " between the parts of a line. */
export function piped(parts: ParagraphChild[]) {
  return parts.flatMap((part, i) => (i === 0 ? [part] : [grey("  |  "), part]));
}

export const section = (title: string) =>
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [text(title.toUpperCase())] });

/** A line with a date at the right margin. */
export const dated = (
  title: ParagraphChild[],
  date: TextRun,
  { before = 0, after = 40, keepNext = false } = {},
) =>
  new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: CONTENT }],
    keepNext,
    spacing: { before, after },
    children: [...title, new TextRun({ text: "\t" }), date],
  });

export const bullet = (value: string) =>
  new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 40 },
    children: [text(value)],
  });

/** Your photo, floating at the right margin from the top of its paragraph. */
export async function photo() {
  if (!site.headshot) return [];
  return [
    new ImageRun({
      type: "jpg",
      data: await readFile(join(process.cwd(), "public", site.headshot)),
      transformation: PHOTO,
      altText: { name: "Photo", title: "Photo", description: `Photo of ${site.fullName}` },
      floating: {
        horizontalPosition: {
          relative: HorizontalPositionRelativeFrom.MARGIN,
          align: HorizontalPositionAlign.RIGHT,
        },
        verticalPosition: { relative: VerticalPositionRelativeFrom.PARAGRAPH, offset: 0 },
        wrap: { type: TextWrappingType.NONE },
      },
    }),
  ];
}

/** Name, title, contact line and links, with the photo at the right. */
export async function header(role: string) {
  const image = await photo();
  return [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [...image, text(cv.name.toUpperCase())],
    }),
    new Paragraph({
      spacing: { after: 80 },
      children: [new TextRun({ text: role, bold: true, size: 24 })],
    }),
    new Paragraph({
      spacing: { after: 40 },
      children: piped([
        link(`tel:${cv.phone}`, cv.phone),
        link(`mailto:${site.email}`, site.email),
        grey(cv.address),
      ]),
    }),
    new Paragraph({
      // Leaves room for the photo, which hangs below this line.
      spacing: { after: image.length > 0 ? 260 : 0 },
      children: piped(getResumeLinks().map((l) => link(l.href, l.label))),
    }),
  ];
}

/** A letter-size document in the shared styles. */
export function document(title: string, description: string, children: (Paragraph | Table)[]) {
  return new Document({
    title,
    creator: site.fullName,
    description,
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 21, color: INK },
          paragraph: { spacing: { line: 252 } },
        },
        title: {
          run: { font: FONT, size: 40, bold: true, color: INK },
          paragraph: { spacing: { before: 0, after: 60 }, keepNext: true },
        },
        heading1: {
          run: { font: FONT, size: 21, bold: true, color: INK },
          paragraph: {
            spacing: { before: 200, after: 90 },
            keepNext: true,
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: GREY, space: 3 } },
          },
        },
      },
    },
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 340, hanging: 220 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: PAGE,
            margin: { top: MARGIN.y, bottom: MARGIN.y, left: MARGIN.x, right: MARGIN.x },
          },
        },
        children,
      },
    ],
  });
}

/** Sends the document as a download. */
export async function download(doc: Document, fileName: string) {
  const file = await Packer.toBuffer(doc);
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${fileName}.docx"`,
    },
  });
}
