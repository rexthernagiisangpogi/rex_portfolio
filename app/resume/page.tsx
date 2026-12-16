import { ArrowLeft, Download } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { CopyLinkButton } from "@/components/sections/CopyLinkButton";
import { Button } from "@/components/ui/Button";
import { certificates } from "@/data/certificates";
import { education, experience, resumeRole, resumeSkills, resumeSummary } from "@/data/experience";
import { site } from "@/data/site";
import { projectTypeLabels } from "@/lib/content";
import { getResumeLinks, getResumeProjects, projectPeriod } from "@/lib/resume";
import { cn, formatMonth } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Resume",
  description: `${site.name}'s experience, education, projects and skills.`,
};

/**
 * A one-page, document-style resume: header with your photo, then summary, education,
 * experience, projects, skills, and certificates and awards. It prints cleanly, and
 * `npm run resume:pdf` saves it as public/resume.pdf. The Word version is built from the same
 * data in app/resume.docx/route.ts.
 */
export default function ResumePage() {
  const projects = getResumeProjects();
  const links = getResumeLinks();

  return (
    <div className="mx-auto w-full max-w-wide px-5 pt-24 pb-24 sm:px-8 md:pt-28 print:max-w-none print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-semibold text-graphite transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to portfolio
        </Link>
        <div className="flex flex-wrap gap-2">
          <CopyLinkButton />
          <Button asChild size="sm" variant="outline">
            <a href={site.resume.word} download={`${site.resume.fileName}.docx`}>
              <Download aria-hidden />
              Download Word
            </a>
          </Button>
          <Button asChild size="sm">
            <a href={site.resume.pdf} download={`${site.resume.fileName}.pdf`}>
              <Download aria-hidden />
              Download PDF
            </a>
          </Button>
        </div>
      </div>

      <article className="mt-6 rounded-lg border border-rule px-5 py-8 sm:px-12 sm:py-12 print:mt-0 print:rounded-none print:border-0 print:p-0 print:leading-[1.4]">
        <header className="flex items-start justify-between gap-5">
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(1.45rem,0.9rem+2.1vw,2.1rem)] leading-none font-black tracking-[-0.01em] uppercase">
              {site.fullName}
            </h1>
            <p className="mt-2 text-lede leading-snug font-semibold">{resumeRole}</p>
            <p className="mt-2 text-meta text-graphite">
              <a href={`mailto:${site.email}`} className="link">
                {site.email}
              </a>
              <Sep className="max-sm:hidden" />
              <span className="max-sm:block">{site.location}</span>
            </p>
            {links.length > 0 && (
              <p className="mt-0.5 text-meta text-graphite">
                {links.map((l, i) => (
                  <span key={l.href}>
                    {i > 0 && <Sep />}
                    <a href={l.href} className="link" target="_blank" rel="noopener noreferrer">
                      {l.label}
                    </a>
                  </span>
                ))}
              </p>
            )}
          </div>
          {site.headshot && (
            <Image
              src={site.headshot}
              alt=""
              width={400}
              height={500}
              priority
              sizes="7rem"
              className="w-20 shrink-0 rounded-md border border-rule sm:w-28 print:w-[1.1in]"
            />
          )}
        </header>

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
                <dt className="font-bold">{g.group}:</dt>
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

function Sep({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("mx-2 text-graphite/60", className)}>
      |
    </span>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 break-inside-avoid-page print:mt-4">
      <h2 className="mb-3 border-b border-ink/70 pb-1.5 text-meta font-extrabold tracking-[0.04em] uppercase print:mb-2 print:pb-1">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ title, when }: { title: ReactNode; when: ReactNode }) {
  return (
    <div className="flex flex-col gap-x-6 sm:flex-row sm:items-baseline sm:justify-between">
      <p>{title}</p>
      <p className="shrink-0 text-graphite tabular-nums">{when}</p>
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-1.5 list-disc space-y-1 pl-5 marker:text-graphite print:mt-1 print:space-y-0.5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
