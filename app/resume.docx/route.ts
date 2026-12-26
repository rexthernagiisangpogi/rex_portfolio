import { Paragraph } from "docx";

import { certificates } from "@/data/certificates";
import { education, experience, resumeRole, resumeSkills, resumeSummary } from "@/data/experience";
import { site } from "@/data/site";
import { projectTypeLabels } from "@/lib/content";
import {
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
import { getResumeProjects, projectPeriod } from "@/lib/resume";
import { formatMonth } from "@/lib/utils";

// The resume as an editable Word file, made from the same data as /resume. Built once, at
// build time, so it always matches the page.
export const dynamic = "force-static";

async function resume() {
  const children = [
    ...(await header(resumeRole)),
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

  return document(`${site.fullName}, ${resumeRole}`, "Resume", children);
}

export async function GET() {
  return download(await resume(), site.resume.fileName);
}
