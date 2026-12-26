import { ArrowLeft, Download, FileText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { CopyLinkButton } from "@/components/sections/CopyLinkButton";
import { Button } from "@/components/ui/Button";
import { site } from "@/data/site";
import { getResumeLinks } from "@/lib/resume";
import { cn } from "@/lib/utils";

// The pieces the resume (/resume) and the CV (/cv) share, so the two documents look alike.

type Files = { pdf: string; word: string; fileName: string };

/** Back link, the other document, copy link and the two downloads. Hidden when printing. */
export function DocToolbar({
  files,
  other,
}: {
  files: Files;
  other: { href: string; label: string };
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-semibold text-graphite transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to portfolio
      </Link>
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="ghost">
          <Link href={other.href}>
            <FileText aria-hidden />
            {other.label}
          </Link>
        </Button>
        <CopyLinkButton />
        <Button asChild size="sm" variant="outline">
          <a href={files.word} download={`${files.fileName}.docx`}>
            <Download aria-hidden />
            Download Word
          </a>
        </Button>
        <Button asChild size="sm">
          <a href={files.pdf} download={`${files.fileName}.pdf`}>
            <Download aria-hidden />
            Download PDF
          </a>
        </Button>
      </div>
    </div>
  );
}

/** Name, title, contact line, links and photo. */
export function DocHeader({ role, kicker }: { role: string; kicker?: string }) {
  const links = getResumeLinks();
  return (
    <header className="flex items-start justify-between gap-5">
      <div className="min-w-0">
        {kicker && (
          <p className="mb-2 text-meta font-semibold tracking-[0.04em] text-graphite">{kicker}</p>
        )}
        <h1 className="font-display text-[clamp(1.45rem,0.9rem+2.1vw,2.1rem)] leading-none font-black tracking-[-0.01em] uppercase">
          {site.fullName}
        </h1>
        <p className="mt-2 text-lede leading-snug font-semibold">{role}</p>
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
  );
}

export function Sep({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("mx-2 text-graphite/60", className)}>
      |
    </span>
  );
}

export function Block({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("mt-8 break-inside-avoid-page print:mt-4", className)}>
      <h2 className="mb-3 border-b border-ink/70 pb-1.5 text-meta font-extrabold tracking-[0.04em] uppercase print:mb-2 print:pb-1">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Row({ title, when }: { title: ReactNode; when: ReactNode }) {
  return (
    <div className="flex flex-col gap-x-6 sm:flex-row sm:items-baseline sm:justify-between">
      <p>{title}</p>
      <p className="shrink-0 text-graphite tabular-nums">{when}</p>
    </div>
  );
}

export function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-1.5 list-disc space-y-1 pl-5 marker:text-graphite print:mt-1 print:space-y-0.5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
