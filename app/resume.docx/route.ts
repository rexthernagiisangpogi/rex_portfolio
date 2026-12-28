import { BorderStyle, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";

import { cv, cvCertifications, cvPersonalInfo, cvSchools } from "@/data/cv";
import { experience, resumeRole } from "@/data/experience";
import { site } from "@/data/site";
import {
  CONTENT,
  bold,
  bullet,
  dated,
  document,
  download,
  grey,
  header,
  piped,
  section,
  text,
} from "@/lib/docx";
import { getResumeProjects, projectLine, projectPeriod } from "@/lib/resume";
import { formatMonth } from "@/lib/utils";

// The resume as an editable Word file, made from the same data as /resume. Built once, at
// build time, so it always matches the page.
export const dynamic = "force-static";

const skillLine = (s: (typeof cv.skills)[number]) =>
  new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 20 },
    children: [bold(s.name), ...(s.detail ? [text(` ${s.detail}`)] : [])],
  });

/** The short skills two to a row, the long one across both columns, like the PDF. No borders. */
function skillsTable() {
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const borders = { top: none, bottom: none, left: none, right: none };
  const half = CONTENT / 2;
  const short = cv.skills.filter((s) => !s.detail);
  const long = cv.skills.filter((s) => s.detail);
  const cell = (s: (typeof cv.skills)[number] | undefined, span = 1) =>
    new TableCell({
      borders,
      columnSpan: span,
      width: { size: half * span, type: WidthType.DXA },
      margins: { top: 0, bottom: 0, left: 0, right: 0 },
      children: [s ? skillLine(s) : new Paragraph({ children: [] })],
    });
  const rows = [];
  for (let i = 0; i < short.length; i += 2) {
    rows.push(new TableRow({ children: [cell(short[i]), cell(short[i + 1])] }));
  }
  for (const s of long) rows.push(new TableRow({ children: [cell(s, 2)] }));
  return new Table({
    width: { size: CONTENT, type: WidthType.DXA },
    columnWidths: [half, half],
    borders: { ...borders, insideHorizontal: none, insideVertical: none },
    rows,
  });
}

async function resume() {
  const children: (Paragraph | Table)[] = [...(await header(resumeRole))];

  children.push(
    section("Objective"),
    new Paragraph({ children: [text(cv.objective)] }),
    section("Personal information"),
    new Paragraph({
      children: piped(cvPersonalInfo().map((f) => text(`${f.term}: ${f.detail}`))),
    }),
    section("Education"),
    ...cvSchools().map((e) =>
      dated(piped([bold(`${e.school} – ${e.degree}`), grey(e.place)]), bold(e.years)),
    ),
  );

  if (experience.length > 0) {
    children.push(
      section("Professional experience"),
      ...experience.flatMap((job) => [
        dated(
          piped([bold(job.role), text(`${job.org}, ${job.location}`)]),
          bold(`${formatMonth(job.start)} – ${job.end ? formatMonth(job.end) : "Present"}`),
        ),
        ...job.highlights.map(bullet),
      ]),
    );
  }

  children.push(
    section("Projects"),
    ...getResumeProjects().flatMap((p, i) => [
      dated(piped([bold(p.title), text(p.tagline)]), grey(projectPeriod(p)), {
        before: i === 0 ? 0 : 100,
        after: 0,
        keepNext: true,
      }),
      new Paragraph({ keepNext: true, children: [text(projectLine(p))] }),
      new Paragraph({
        spacing: { after: 40 },
        children: [new TextRun({ text: p.tools.join(", "), color: "555555", size: 19 })],
      }),
    ]),
    section("Skills"),
    skillsTable(),
  );

  children.push(
    section("Certifications"),
    ...cvCertifications().map((c) => dated([bold(c.title), text(` – ${c.issuer}`)], grey(c.date))),
  );

  return document(`${site.fullName}, ${resumeRole}`, "Resume", children);
}

export async function GET() {
  return download(await resume(), site.resume.fileName);
}
