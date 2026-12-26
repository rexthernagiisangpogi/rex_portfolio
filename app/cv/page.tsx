import type { Metadata } from "next";
import Link from "next/link";

import { Block, Bullets, DocHeader, DocToolbar, Row, Sep } from "@/components/document/Parts";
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
import { projectPeriod } from "@/lib/resume";
import { formatMonth } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Curriculum Vitae",
  description: `${site.name}'s full CV: education, every project in detail, skills, certificates and references.`,
  alternates: { canonical: "/cv" },
};

/**
 * The full CV: longer than the one-page resume, with every project in detail, what each
 * certificate covered, interests and references. Made from the same data as /resume, so the two
 * never disagree. `npm run resume:pdf` saves it as public/cv.pdf; the Word version is
 * app/cv.docx/route.ts.
 */
export default function CvPage() {
  const projects = getProjects();

  return (
    <div
      data-doc="cv"
      className="mx-auto w-full max-w-wide px-5 pt-24 pb-24 sm:px-8 md:pt-28 print:max-w-none print:p-0"
    >
      <DocToolbar files={site.cv} other={{ href: "/resume", label: "View resume" }} />

      <article className="mt-6 rounded-lg border border-rule px-5 py-8 sm:px-12 sm:py-12 print:mt-0 print:rounded-none print:border-0 print:p-0 print:leading-[1.45]">
        <DocHeader role={resumeRole} kicker="Curriculum Vitae" />

        <Block title="Profile">
          <div className="space-y-2">
            {cvProfile.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Block>

        <Block title="Career objective">
          <p>{cvObjective}</p>
        </Block>

        {cvPersonal.length > 0 && (
          <Block title="Personal information">
            <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[max-content_1fr]">
              {cvPersonal.map((f) => (
                <div key={f.term} className="contents">
                  <dt className="font-bold">{f.term}</dt>
                  <dd>{f.detail}</dd>
                </div>
              ))}
            </dl>
          </Block>
        )}

        {education.length > 0 && (
          <Block title="Education">
            <ul className="space-y-1.5">
              {education.map((e) => (
                <li key={e.school}>
                  <Row
                    title={
                      <>
                        <strong className="font-bold">{e.degree}</strong>
                        <Sep />
                        {e.school}
                      </>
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
                  <p className="mt-1">{job.summary}</p>
                  <Bullets items={job.highlights} />
                </li>
              ))}
            </ul>
          </Block>
        )}

        {/* Long, so it may run across pages; each project stays together. */}
        <section className="mt-8 print:mt-4">
          <h2 className="mb-3 border-b border-ink/70 pb-1.5 text-meta font-extrabold tracking-[0.04em] uppercase print:mb-2 print:pb-1">
            Projects
          </h2>
          <ul className="space-y-7 print:space-y-4">
            {projects.map((p) => (
              <li key={p.slug} className="break-inside-avoid">
                <Row
                  title={
                    <>
                      <strong className="font-bold">{p.title}</strong>
                      <Sep />
                      {p.tagline}
                    </>
                  }
                  when={
                    <strong className="font-bold whitespace-nowrap text-ink">
                      {projectPeriod(p)}
                    </strong>
                  }
                />
                <p className="text-graphite">
                  {p.role}
                  <Sep />
                  {projectTypeLabels[p.type]}
                  {p.status && (
                    <>
                      <Sep />
                      {p.status}
                    </>
                  )}
                </p>
                <p className="mt-1.5">{p.summary}</p>
                {p.resume.length > 0 && <Bullets items={p.resume} />}
                <dl className="mt-1.5 space-y-0.5">
                  {p.tags.length > 0 && (
                    <div className="sm:flex sm:gap-1.5">
                      <dt className="shrink-0 font-bold">Features:</dt>
                      <dd>{p.tags.join(", ")}</dd>
                    </div>
                  )}
                  <div className="sm:flex sm:gap-1.5">
                    <dt className="shrink-0 font-bold">Tech:</dt>
                    <dd>{p.tools.join(", ")}</dd>
                  </div>
                  <div className="sm:flex sm:gap-1.5">
                    <dt className="shrink-0 font-bold">
                      {p.app ? "Case study and live demo:" : "Case study:"}
                    </dt>
                    <dd className="[overflow-wrap:anywhere]">
                      <Link href={`/projects/${p.slug}`} className="link">
                        {`${site.publicUrl.replace(/^https?:\/\//, "")}/projects/${p.slug}`}
                      </Link>
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </section>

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
          <Block title="Certifications and training">
            <ul className="space-y-3">
              {certificates.map((c) => (
                <li key={c.title}>
                  <Row
                    title={
                      <>
                        <strong className="font-bold">{c.title}</strong>
                        <Sep />
                        {c.issuer}
                      </>
                    }
                    when={formatMonth(c.date.slice(0, 7))}
                  />
                  <p className="text-graphite">
                    {c.kind}. {c.description}
                  </p>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {about.interests.length > 0 && (
          <Block title="Interests">
            <p>{about.interests.join(", ")}</p>
          </Block>
        )}

        <Block title="References">
          <p>{cvReferences}</p>
        </Block>
      </article>
    </div>
  );
}
