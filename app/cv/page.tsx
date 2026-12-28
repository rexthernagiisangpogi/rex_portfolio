import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";

import { Block, DocToolbar, Sep } from "@/components/document/Parts";
import { cv, cvPersonalInfo } from "@/data/cv";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Curriculum Vitae",
  description: `${site.name}'s CV: objective, personal information, skills, certifications and education.`,
  alternates: { canonical: "/cv" },
};

/**
 * Your CV, laid out like your own: name and contact line with the photo, then objective,
 * personal information, skills, certifications and education. The text is in data/cv.ts.
 * The "Download PDF" button gives your own file, public/cv.pdf; the Word version is
 * app/cv.docx/route.ts.
 */
export default function CvPage() {
  return (
    <div
      data-doc="cv"
      className="mx-auto w-full max-w-wide px-5 pt-24 pb-24 sm:px-8 md:pt-28 print:max-w-none print:p-0"
    >
      <DocToolbar files={site.cv} other={{ href: "/resume", label: "View resume" }} />

      <article className="mt-6 rounded-lg border border-rule px-5 py-8 sm:px-12 sm:py-12 print:mt-0 print:rounded-none print:border-0 print:p-0 print:leading-[1.35]">
        <header className="flex items-start justify-between gap-5 max-sm:flex-col-reverse">
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(1.45rem,0.9rem+2.1vw,2.1rem)] leading-none font-black tracking-[-0.01em] uppercase print:text-[26px]">
              {cv.name}
            </h1>
            <p className="mt-3 text-meta text-graphite">
              <a href={`tel:${cv.phone}`} className="link max-sm:table">
                {cv.phone}
              </a>
              <Sep className="max-sm:hidden" />
              <a href={`mailto:${cv.email}`} className="link max-sm:table">
                {cv.email}
              </a>
              <Sep className="max-sm:hidden" />
              <span className="max-sm:block">{cv.address}</span>
            </p>
          </div>
          {site.headshot && (
            <Image
              src={site.headshot}
              alt=""
              width={400}
              height={500}
              priority
              sizes="7rem"
              className="w-20 shrink-0 rounded-md border border-rule sm:w-28 print:w-[0.95in]"
            />
          )}
        </header>

        <Block title="Objectives" className={gap}>
          <p>{cv.objective}</p>
        </Block>

        <Block title="Personal information" className={gap}>
          <List className="sm:grid sm:grid-cols-2 sm:space-y-0 sm:gap-x-8 sm:gap-y-1.5 print:grid print:grid-cols-2 print:gap-y-0">
            {cvPersonalInfo().map((f) => (
              <li key={f.term}>
                {f.term}: {f.detail}
              </li>
            ))}
          </List>
        </Block>

        <Block title="Skills" className={gap}>
          <List className="print:grid print:grid-cols-2 print:gap-x-8">
            {cv.skills.map((s) => (
              <li key={s.name} className={cn(s.detail && "print:col-span-2")}>
                <strong className="font-bold">{s.name}</strong>
                {s.detail && <> {s.detail}</>}
              </li>
            ))}
          </List>
        </Block>

        <Block title="Certifications" className={gap}>
          <List>
            {cv.certifications.map((c) => (
              <li key={c.title}>
                <strong className="font-bold">{c.title}</strong>
                <span className="block text-meta text-graphite">{c.detail}</span>
              </li>
            ))}
          </List>
        </Block>

        {cv.education.map((e) => (
          <Block key={e.level} title={e.level} className={gap}>
            <List>
              {e.schools.map((s) => (
                <li key={s.school}>
                  <strong className="block font-bold">{s.school}</strong>
                  {s.degree && <span className="block">{s.degree}</span>}
                  {s.degree ? (
                    <>
                      <span className="block">{s.place}</span>
                      <span className="block">{s.years}</span>
                    </>
                  ) : (
                    <>
                      <span className="block">{s.years}</span>
                      <span className="block">{s.place}</span>
                    </>
                  )}
                </li>
              ))}
            </List>
          </Block>
        ))}

        <p className="mt-10 border-t border-ink/70 pt-3 font-semibold print:mt-4">
          {cv.certification}
        </p>
      </article>
    </div>
  );
}

// Slightly closer sections on paper, so the CV fits one page like the original.
const gap = "print:mt-3";

function List({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul
      className={cn("list-disc space-y-1.5 pl-5 marker:text-graphite print:space-y-0", className)}
    >
      {children}
    </ul>
  );
}
