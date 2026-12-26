import { Paragraph } from "docx";

import { about } from "@/data/about";
import { certificates } from "@/data/certificates";
import {
  cvObjective,
  cvPersonal,
  cvProfile,
  cvReferences,
  education,
  experience,
  resumeRole,
  resumeSkills,
} from "@/data/experience";
import { site } from "@/data/site";
import { getProjects, projectTypeLabels } from "@/lib/content";
import {
  bold,
  bullet,
  dated,
  document,
  download,
  grey,
  header,
  link,
  piped,
  section,
  text,
} from "@/lib/docx";
import { projectPeriod } from "@/lib/resume";
import { formatMonth } from "@/lib/utils";

// The CV as an editable Word file, made from the same data as /cv. Built once, at build time,
// so it always matches the page.
export const dynamic = "force-static";

const para = (value: string, after = 80) =>
  new Paragraph({ spacing: { after }, children: [text(value)] });

/** "Label: value" on one line, e.g. "Tech: Kotlin, Android". */
const labelled = (label: string, value: Parameters<typeof piped>[0][number], keepNext = false) =>
  new Paragraph({ keepNext, spacing: { after: 30 }, children: [bold(`${label}: `), value] });

async function cv() {
  const children = [
    ...(await header(resumeRole, "CURRICULUM VITAE")),
    section("Profile"),
    ...cvProfile.map((p) => para(p)),
    section("Career objective"),
    para(cvObjective, 0),
  ];

  if (cvPersonal.length > 0) {
    children.push(
      section("Personal information"),
      ...cvPersonal.map((f) => labelled(f.term, text(f.detail))),
    );
  }

  if (education.length > 0) {
    children.push(
      section("Education"),
      ...education.map((e) =>
        dated(piped([bold(e.degree), text(e.school)]), bold(`${e.start} – ${e.end}`)),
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
        para(job.summary, 40),
        ...job.highlights.map(bullet),
      ]),
    );
  }

  children.push(
    section("Projects"),
    ...getProjects().flatMap((p, i) => {
      const url = `${site.publicUrl}/projects/${p.slug}`;
      return [
        dated(piped([bold(p.title), text(p.tagline)]), bold(projectPeriod(p)), {
          before: i === 0 ? 0 : 220,
          after: 0,
          keepNext: true,
        }),
        new Paragraph({
          keepNext: true,
          spacing: { after: 60 },
          children: piped([
            grey(p.role),
            grey(projectTypeLabels[p.type]),
            ...(p.status ? [grey(p.status)] : []),
          ]),
        }),
        new Paragraph({ keepNext: true, spacing: { after: 40 }, children: [text(p.summary)] }),
        ...p.resume.map(bullet),
        ...(p.tags.length > 0 ? [labelled("Features", text(p.tags.join(", ")), true)] : []),
        labelled("Tech", text(p.tools.join(", ")), true),
        labelled(
          p.app ? "Case study and live demo" : "Case study",
          link(url, url.replace(/^https?:\/\//, "")),
        ),
      ];
    }),
    section("Technical skills"),
    ...resumeSkills.map((g) => labelled(g.group, text(g.items.join(", ")))),
  );

  if (certificates.length > 0) {
    children.push(
      section("Certifications and training"),
      ...certificates.flatMap((c, i) => [
        dated(piped([bold(c.title), text(c.issuer)]), grey(formatMonth(c.date.slice(0, 7))), {
          before: i === 0 ? 0 : 120,
          after: 0,
          keepNext: true,
        }),
        new Paragraph({ children: [grey(`${c.kind}. ${c.description}`)] }),
      ]),
    );
  }

  if (about.interests.length > 0) {
    children.push(section("Interests"), para(about.interests.join(", "), 0));
  }

  children.push(section("References"), para(cvReferences, 0));

  return document(`${site.fullName}, Curriculum Vitae`, "Curriculum Vitae", children);
}

export async function GET() {
  return download(await cv(), site.cv.fileName);
}
