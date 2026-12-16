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
  TabStopType,
  TextRun,
  TextWrappingType,
  VerticalPositionRelativeFrom,
  type ParagraphChild,
} from "docx";

import { certificates } from "@/data/certificates";
import { education, experience, resumeRole, resumeSkills, resumeSummary } from "@/data/experience";
import { site } from "@/data/site";
import { projectTypeLabels } from "@/lib/content";
import { getResumeLinks, getResumeProjects, projectPeriod } from "@/lib/resume";
import { formatMonth } from "@/lib/utils";

// The resume as an editable Word file, made from the same data as /resume. Built once, at
// build time, so it always matches the page.
export const dynamic = "force-static";

const FONT = "Arial";
const INK = "111111";
const GREY = "555555";
// Word measures pages in twentieths of a point: 1440 is an inch.
const PAGE = { width: 12240, height: 15840 };
const MARGIN = { x: 1008, y: 864 };
const CONTENT = PAGE.width - MARGIN.x * 2;
const PHOTO = { width: 92, height: 115 };

const text = (value: string) => new TextRun({ text: value });
const bold = (value: string) => new TextRun({ text: value, bold: true });
const grey = (value: string) => new TextRun({ text: value, color: GREY });

function link(href: string, label: string) {
  return new ExternalHyperlink({ link: href, children: [grey(label)] });
}

/** Puts " | " between the parts of a line. */
function piped(parts: ParagraphChild[]) {
  return parts.flatMap((part, i) => (i === 0 ? [part] : [grey("  |  "), part]));
}

const section = (title: string) =>
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [text(title.toUpperCase())] });

/** A line with a date at the right margin. */
const dated = (title: ParagraphChild[], date: TextRun, after = 40) =>
  new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: CONTENT }],
    spacing: { after },
    children: [...title, new TextRun({ text: "\t" }), date],
  });

const bullet = (value: string) =>
  new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 40 },
    children: [text(value)],
  });

async function header() {
  const photo = site.headshot
    ? [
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
      ]
    : [];

  return [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [...photo, text(site.fullName.toUpperCase())],
    }),
    new Paragraph({
      spacing: { after: 80 },
      children: [new TextRun({ text: resumeRole, bold: true, size: 24 })],
    }),
    new Paragraph({
      spacing: { after: 40 },
      children: piped([link(`mailto:${site.email}`, site.email), grey(site.location)]),
    }),
    new Paragraph({
      // Leaves room for the photo, which hangs below this line.
      spacing: { after: photo.length > 0 ? 260 : 0 },
      children: piped(getResumeLinks().map((l) => link(l.href, l.label))),
    }),
  ];
}

async function resume() {
  const children = [
    ...(await header()),
    section("Professional summary"),
    new Paragraph({ children: [text(resumeSummary)] }),
  ];

  if (education.length > 0) {
    children.push(
      section("Education"),
      ...education.map((e) =>
        dated([bold(`${e.school} – ${e.degree}`)], bold(`${e.start} – ${e.end}`)),
      ),
    );
  }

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
      new Paragraph({
        keepNext: true,
        spacing: { before: i === 0 ? 0 : 140 },
        children: piped([
          bold(p.title),
          text(p.tagline),
          text(projectTypeLabels[p.type]),
          text(projectPeriod(p)),
        ]),
      }),
      new Paragraph({
        keepNext: true,
        spacing: { after: 40 },
        children: [grey(`Tech: ${p.tools.join(", ")}`)],
      }),
      ...(p.resume.length > 0 ? p.resume : [p.summary]).map(bullet),
    ]),
    section("Technical skills"),
    ...resumeSkills.map(
      (g) =>
        new Paragraph({
          spacing: { after: 30 },
          children: [bold(`${g.group}: `), text(g.items.join(", "))],
        }),
    ),
  );

  if (certificates.length > 0) {
    children.push(
      section("Certifications and awards"),
      ...certificates.map((c) =>
        dated([bold(c.title), text(` – ${c.issuer}`)], grey(formatMonth(c.date.slice(0, 7)))),
      ),
    );
  }

  return new Document({
    title: `${site.fullName}, ${resumeRole}`,
    creator: site.fullName,
    description: "Resume",
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 21, color: INK },
          paragraph: { spacing: { line: 264 } },
        },
        title: {
          run: { font: FONT, size: 40, bold: true, color: INK },
          paragraph: { spacing: { before: 0, after: 60 }, keepNext: true },
        },
        heading1: {
          run: { font: FONT, size: 21, bold: true, color: INK },
          paragraph: {
            spacing: { before: 240, after: 100 },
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

export async function GET() {
  const file = await Packer.toBuffer(await resume());
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${site.resume.fileName}.docx"`,
    },
  });
}
