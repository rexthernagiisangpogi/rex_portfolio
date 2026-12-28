import { HeadingLevel, Paragraph, TextRun } from "docx";

import { cv, cvPersonalInfo } from "@/data/cv";
import { site } from "@/data/site";
import {
  bold,
  bullet,
  document,
  download,
  grey,
  link,
  photo,
  piped,
  section,
  text,
} from "@/lib/docx";

// The CV as an editable Word file, made from the same data as /cv (data/cv.ts). Built once, at
// build time, so it always matches the page.
export const dynamic = "force-static";

/** A bulleted item whose later lines sit under the first, like the paper CV. */
const item = (lines: TextRun[][], after = 60) =>
  lines.map(
    (runs, i) =>
      new Paragraph({
        ...(i === 0
          ? { numbering: { reference: "bullets", level: 0 } }
          : { indent: { left: 340 } }),
        keepNext: i < lines.length - 1,
        spacing: { after: i === lines.length - 1 ? after : 0 },
        children: runs,
      }),
  );

async function document_() {
  const children = [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [...(await photo()), text(cv.name.toUpperCase())],
    }),
    new Paragraph({
      // Leaves room for the photo, which hangs below this line.
      spacing: { after: site.headshot ? 900 : 0 },
      children: piped([
        link(`tel:${cv.phone}`, cv.phone),
        link(`mailto:${cv.email}`, cv.email),
        grey(cv.address),
      ]),
    }),
    section("Objectives"),
    new Paragraph({ children: [text(cv.objective)] }),
    section("Personal information"),
    ...cvPersonalInfo().map((f) => bullet(`${f.term}: ${f.detail}`)),
    section("Skills"),
    ...cv.skills.flatMap((s) =>
      item([[bold(s.name), ...(s.detail ? [text(` ${s.detail}`)] : [])]], 40),
    ),
    section("Certifications"),
    ...cv.certifications.flatMap((c) =>
      item([[bold(c.title)], [new TextRun({ text: c.detail, color: "555555", size: 18 })]]),
    ),
    ...cv.education.flatMap((e) => [
      section(e.level),
      ...e.schools.flatMap((s) =>
        item(
          s.degree
            ? [[bold(s.school)], [text(s.degree)], [text(s.place)], [text(s.years)]]
            : [[bold(s.school)], [text(s.years)], [text(s.place)]],
        ),
      ),
    ]),
    new Paragraph({
      spacing: { before: 360 },
      border: { top: { style: "single", size: 6, color: "111111", space: 6 } },
      children: [bold(cv.certification)],
    }),
  ];

  return document(`${cv.name}, Curriculum Vitae`, "Curriculum Vitae", children);
}

export async function GET() {
  return download(await document_(), site.cv.fileName);
}
