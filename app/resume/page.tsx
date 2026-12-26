import type { Metadata } from "next";
import Link from "next/link";

import { Block, Bullets, DocHeader, DocToolbar, Row, Sep } from "@/components/document/Parts";
import { certificates } from "@/data/certificates";
import { education, experience, resumeRole, resumeSkills, resumeSummary } from "@/data/experience";
import { site } from "@/data/site";
import { projectTypeLabels } from "@/lib/content";
import { getResumeProjects, projectPeriod } from "@/lib/resume";
import { formatMonth } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Resume",
  description: `${site.name}'s experience, education, projects and skills.`,
  alternates: { canonical: "/resume" },
};

/**
 * A one-page, document-style resume: header with your photo, then summary, education,
 * experience, projects, skills, and certificates and awards. It prints cleanly, and
 * `npm run resume:pdf` saves it as public/resume.pdf. The Word version is built from the same
 * data in app/resume.docx/route.ts. The longer CV is at /cv.
 */
export default function ResumePage() {
  const projects = getResumeProjects();

  return (
    <div className="mx-auto w-full max-w-wide px-5 pt-24 pb-24 sm:px-8 md:pt-28 print:max-w-none print:p-0">
      <DocToolbar files={site.resume} other={{ href: "/cv", label: "View CV" }} />

      <article className="mt-6 rounded-lg border border-rule px-5 py-8 sm:px-12 sm:py-12 print:mt-0 print:rounded-none print:border-0 print:p-0 print:leading-[1.4]">
        <DocHeader role={resumeRole} />

        <Block title="Professional summary">
          <p>{resumeSummary}</p>
        </Block>

        {education.length > 0 && (
          <Block title="Education">
            <ul className="space-y-1.5">
              {education.map((e) => (
                <li key={e.school}>
                  <Row
                    title={
                      <strong className="font-bold">
                        {e.school} – {e.degree}
                      </strong>
                    }
                    when={
                      <strong className="font-bold text-ink">
                        {e.start} – {e.end}
                      </strong>
                    }
                  />
                </li>
              ))}
            </ul>
          </Block>
        )}

        {experience.length > 0 && (
          <Block title="Professional experience">
            <ul className="space-y-5">
              {experience.map((job) => (
                <li key={`${job.org}-${job.start}`}>
                  <Row
                    title={
                      <>
                        <strong className="font-bold">{job.role}</strong>
                        <Sep />
                        {job.org}, {job.location}
                      </>
                    }
                    when={
                      <strong className="font-bold text-ink">
                        {formatMonth(job.start)} – {job.end ? formatMonth(job.end) : "Present"}
                      </strong>
                    }
                  />
                  <Bullets items={job.highlights} />
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block title="Projects">
          <ul className="space-y-5 print:space-y-3">
            {projects.map((p) => (
              <li key={p.slug} className="break-inside-avoid">
                <p>
                  <Link href={`/projects/${p.slug}`} className="font-bold">
                    {p.title}
                  </Link>
                  <Sep />
                  {p.tagline}
                  <Sep />
                  {projectTypeLabels[p.type]}
                  <Sep />
                  <span className="whitespace-nowrap">{projectPeriod(p)}</span>
                </p>
                <p className="text-graphite">Tech: {p.tools.join(", ")}</p>
                <Bullets items={p.resume.length > 0 ? p.resume : [p.summary]} />
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Technical skills">
          <dl className="space-y-1">
            {resumeSkills.map((g) => (
              <div key={g.group} className="sm:flex sm:gap-1.5">
                <dt className="shrink-0 font-bold">{g.group}:</dt>
                <dd>{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Block>

        {certificates.length > 0 && (
          <Block title="Certifications and awards">
            <ul className="space-y-1.5">
              {certificates.map((c) => (
                <li key={c.title}>
                  <Row
                    title={
                      <>
                        <strong className="font-bold">{c.title}</strong> – {c.issuer}
                      </>
                    }
                    when={formatMonth(c.date.slice(0, 7))}
                  />
                </li>
              ))}
            </ul>
          </Block>
        )}
      </article>
    </div>
  );
}
