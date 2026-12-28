import type { Metadata } from "next";
import Link from "next/link";

import { Block, Bullets, DocHeader, DocToolbar, Row, Sep } from "@/components/document/Parts";
import { cv, cvCertifications, cvPersonalInfo, cvSchools } from "@/data/cv";
import { experience, resumeRole } from "@/data/experience";
import { site } from "@/data/site";
import { getResumeProjects, projectLine, projectPeriod } from "@/lib/resume";
import { formatMonth } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Resume",
  description: `${site.name}'s experience, education, projects and skills.`,
  alternates: { canonical: "/resume" },
};

/**
 * A document-style resume: header with your photo, then objective, personal
 * information, education, experience, projects, skills and certifications (the personal details,
 * schools, skills and certifications come from your CV, data/cv.ts). It prints cleanly, and
 * `npm run resume:pdf` saves it as public/resume.pdf. The Word version is built from the same
 * data in app/resume.docx/route.ts. The longer CV is at /cv.
 */
export default function ResumePage() {
  const projects = getResumeProjects();

  return (
    <div className="mx-auto w-full max-w-wide px-5 pt-24 pb-24 sm:px-8 md:pt-28 print:max-w-none print:p-0">
      <DocToolbar files={site.resume} other={{ href: "/cv", label: "View CV" }} />

      <article className="mt-6 rounded-lg border border-rule px-5 py-8 sm:px-12 sm:py-12 print:mt-0 print:rounded-none print:border-0 print:p-0 print:leading-[1.35]">
        <DocHeader role={resumeRole} />

        <Block title="Objective" className="print:mt-3">
          <p>{cv.objective}</p>
        </Block>

        <Block title="Personal information" className="print:mt-3">
          <ul className="grid list-disc gap-x-8 gap-y-1 pl-5 marker:text-graphite sm:grid-cols-2 lg:grid-cols-[repeat(4,max-content)] print:grid-cols-[repeat(4,max-content)] print:gap-y-0">
            {cvPersonalInfo().map((f) => (
              <li key={f.term}>
                {f.term}: {f.detail}
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Education" className="print:mt-3">
          <ul className="space-y-1.5 print:space-y-0.5">
            {cvSchools().map((e) => (
              <li key={e.school}>
                <Row
                  title={
                    <>
                      <strong className="font-bold">
                        {e.school} – {e.degree}
                      </strong>
                      <Sep className="max-sm:hidden" />
                      <span className="text-graphite max-sm:block">{e.place}</span>
                    </>
                  }
                  when={<strong className="font-bold text-ink">{e.years}</strong>}
                />
              </li>
            ))}
          </ul>
        </Block>

        {experience.length > 0 && (
          <Block title="Professional experience" className="print:mt-3">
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

        <Block title="Projects" className="print:mt-3">
          <ul className="space-y-3 print:space-y-1.5">
            {projects.map((p) => (
              <li key={p.slug} className="break-inside-avoid">
                <Row
                  title={
                    <>
                      <Link href={`/projects/${p.slug}`} className="font-bold">
                        {p.title}
                      </Link>
                      <Sep />
                      {p.tagline}
                    </>
                  }
                  when={<span className="whitespace-nowrap">{projectPeriod(p)}</span>}
                />
                <p>{projectLine(p)}</p>
                <p className="text-meta text-graphite">{p.tools.join(", ")}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Skills" className="print:mt-3">
          <ul className="grid list-disc gap-x-8 gap-y-1 pl-5 marker:text-graphite sm:grid-cols-2 print:gap-y-0">
            {cv.skills.map((s) => (
              <li key={s.name} className={s.detail ? "sm:col-span-2" : undefined}>
                <strong className="font-bold">{s.name}</strong>
                {s.detail && <> {s.detail}</>}
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Certifications" className="print:mt-3">
          <ul className="space-y-1.5">
            {cvCertifications().map((c) => (
              <li key={c.title}>
                <Row
                  title={
                    <>
                      <strong className="font-bold">{c.title}</strong> – {c.issuer}
                    </>
                  }
                  when={c.date}
                />
              </li>
            ))}
          </ul>
        </Block>
      </article>
    </div>
  );
}
