import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Figure } from "@/components/mdx/Figure";
import { MDXContent } from "@/components/mdx/MDXContent";
import { PhoneDemo } from "@/components/mdx/PhoneDemo";
import { TableOfContents } from "@/components/sections/TableOfContents";
import { Button } from "@/components/ui/Button";
import { RexMark } from "@/components/ui/RexMark";
import { Tag } from "@/components/ui/Tag";
import {
  getAdjacentProjects,
  getProject,
  getProjects,
  projectTypeLabels,
  type Project,
} from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const title = `${project.title}: ${project.tagline}`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title, description: project.summary, type: "article" },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const { previous, next } = getAdjacentProjects(slug);

  const facts = [
    { term: "Role", detail: project.role },
    {
      term: "Timeline",
      // "6 weeks" gets the year added; "Nov 2026 to now" already has it.
      detail: !project.duration
        ? String(project.year)
        : /\d{4}/.test(project.duration)
          ? project.duration
          : `${project.duration}, ${project.year}`,
    },
    { term: "Status", detail: project.status },
    { term: "Team", detail: project.team },
    { term: "Type", detail: projectTypeLabels[project.type] },
    { term: "Outcome", detail: project.outcome },
  ].filter((f): f is { term: string; detail: string } => Boolean(f.detail));

  return (
    <article className="mx-auto w-full max-w-wide px-5 pt-24 pb-20 sm:px-8 md:pt-28">
      <Link
        href="/#work"
        className="inline-flex items-center gap-1.5 font-semibold text-graphite transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All projects
      </Link>

      <header className="mt-10">
        <h1 className="font-display text-h1 font-black tracking-[-0.015em] uppercase">
          {project.title}
        </h1>
        <p className="mt-4 text-lede font-semibold">{project.tagline}</p>
        <p className="mt-6 max-w-[40rem] font-sans text-read">{project.summary}</p>
        {project.tags.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Highlights">
            {project.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-lime px-3 py-1 text-meta font-semibold">
                {tag}
              </li>
            ))}
          </ul>
        )}
      </header>

      <div
        className={
          project.demo
            ? "mt-10 grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto] [&>figure]:my-0"
            : "mt-10 [&>figure]:my-0"
        }
      >
        <Figure
          src={project.cover}
          alt={project.coverAlt}
          caption={project.coverCaption}
          priority
        />
        {project.demo && (
          <PhoneDemo
            src={project.demo.src}
            poster={project.demo.poster}
            label={project.demo.alt}
            title={project.title}
            caption={project.demo.caption}
            app={project.app}
          />
        )}
      </div>

      <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t-2 border-ink pt-8 md:grid-cols-3">
        {facts.map((f) => (
          <div
            key={f.term}
            className={f.term === "Outcome" ? "col-span-2 md:col-span-3" : undefined}
          >
            <dt className="label text-graphite">{f.term}</dt>
            <dd className="mt-1">{f.detail}</dd>
          </div>
        ))}
        {project.tools.length > 0 && (
          <div className="col-span-2 md:col-span-3">
            <dt className="label text-graphite">Stack</dt>
            <dd className="mt-2">
              <ul className="flex flex-wrap gap-2">
                {project.tools.map((tool) => (
                  <li key={tool}>
                    <Tag className="text-ui">{tool}</Tag>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>

      {(project.links.live || project.links.repo) && (
        <div className="mt-8 flex flex-wrap gap-3">
          {project.links.live && (
            <Button asChild variant="outline" size="sm">
              <a href={project.links.live} target="_blank" rel="noopener noreferrer">
                Visit the live site <ArrowUpRight aria-hidden />
              </a>
            </Button>
          )}
          {project.links.repo && (
            <Button asChild variant="outline" size="sm">
              <a href={project.links.repo} target="_blank" rel="noopener noreferrer">
                Read the code <ArrowUpRight aria-hidden />
              </a>
            </Button>
          )}
        </div>
      )}

      <div className="relative mt-16 border-t border-rule pt-16">
        {/* In the left margin on wide screens; above the text otherwise. */}
        <div className="absolute inset-y-16 right-full mr-10 hidden w-40 min-[96rem]:block">
          <TableOfContents entries={project.toc} className="sticky top-8" />
        </div>
        <TableOfContents entries={project.toc} inline className="mb-14 min-[96rem]:hidden" />
        <div className="prose">
          <MDXContent code={project.body} />
        </div>
      </div>

      <div
        data-ground="black"
        className="group mt-24 flex flex-col gap-5 rounded-lg bg-paper p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div className="flex items-center gap-5">
          <RexMark className="hidden h-14 text-mark sm:block" />
          <div>
            <p className="font-display text-xl font-black uppercase">Like what you see?</p>
            <p className="mt-1 text-graphite">I&apos;m open to internships and freelance work.</p>
          </div>
        </div>
        <Button asChild className="shrink-0">
          <Link href="/#contact">
            Let&apos;s talk
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>

      {(next || previous) && (
        <nav aria-label="More projects" className="mt-8 divide-y divide-rule border-y border-rule">
          {next && <AdjacentLink project={next} label="Next project" direction="next" />}
          {previous && (
            <AdjacentLink project={previous} label="Previous project" direction="previous" />
          )}
        </nav>
      )}
    </article>
  );
}

function AdjacentLink({
  project,
  label,
  direction,
}: {
  project: Project;
  label: string;
  direction: "next" | "previous";
}) {
  const Arrow = direction === "next" ? ArrowRight : ArrowLeft;
  return (
    <Link
      href={`/projects/${project.slug}`}
      rel={direction === "next" ? "next" : "prev"}
      className="group flex items-center gap-4 py-4"
    >
      <span className="relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-md bg-paper-raised">
        <Image
          src={project.cover}
          alt=""
          fill
          sizes="5rem"
          unoptimized={project.cover.endsWith(".svg")}
          className="object-cover"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block label text-graphite">{label}</span>
        <span className="block truncate">
          <span className="font-display text-base font-black uppercase decoration-2 underline-offset-4 group-hover:underline">
            {project.title}
          </span>{" "}
          <span className="text-graphite">{project.tagline}</span>
        </span>
      </span>
      <Arrow
        className="size-4 shrink-0 text-graphite transition-colors group-hover:text-ink"
        aria-hidden
      />
    </Link>
  );
}
