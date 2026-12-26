import { ArrowUp } from "lucide-react";
import Link from "next/link";

import { socialIcons } from "@/components/ui/icons";
import { RexMark } from "@/components/ui/RexMark";
import { site } from "@/data/site";
import { getProjects } from "@/lib/content";
import { chapters } from "@/lib/navigation";

const explore = chapters.filter((c) => !["intro", "proof", "portal"].includes(c.id));

/** Black, like the logo's dark panel, with a row of teeth along the top edge. */
export function Footer() {
  const projects = getProjects();

  return (
    <footer data-ground="black" data-band className="bite bg-paper pb-28 print:hidden">
      <div className="mx-auto w-full max-w-page px-5 pt-16 sm:px-10 lg:px-16">
        <div className="grid gap-10 sm:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <p className="font-display text-xl font-black uppercase">{site.fullName}</p>
            <p className="mt-2 max-w-xs text-graphite">{site.tagline}</p>
            <a href={`mailto:${site.email}`} className="mt-5 inline-block font-semibold link">
              {site.email}
            </a>
            <ul className="mt-4 flex gap-1">
              {site.socials.map((link) => {
                const Icon = socialIcons[link.icon];
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                      className="-ml-2 grid size-10 place-items-center rounded-full text-graphite transition-colors hover:text-lime"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav aria-label="Explore">
            <p className="mb-3 label text-graphite">Explore</p>
            <ul className="space-y-2">
              {explore.map((c) => (
                <li key={c.id}>
                  <Link href={c.id === "home" ? "/" : `/#${c.id}`} className="hover:text-lime">
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Projects">
            <p className="mb-3 label text-graphite">Projects</p>
            <ul className="space-y-2">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}`} className="hover:text-lime">
                    {p.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/resume" className="hover:text-lime">
                  Resume
                </Link>
              </li>
              <li>
                <Link href="/cv" className="hover:text-lime">
                  Curriculum Vitae
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* The full logo: your name in lime, with the mark standing in for the R. */}
        <Link
          href="/"
          className="group mt-16 block text-lime"
          aria-label={`${site.fullName}, back to the top of the home page`}
        >
          <span
            aria-hidden
            className="block font-display text-[clamp(2.4rem,0.3rem+10.4vw,10rem)] leading-[0.8] font-black tracking-[0.04em] whitespace-nowrap uppercase select-none"
          >
            <RexMark className="mr-[0.06em] inline-block h-[1.12em] w-auto align-baseline" />
            {site.name.slice(1)}
          </span>
        </Link>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5 text-meta text-graphite">
          <p>
            © {new Date().getFullYear()} {site.fullName}
          </p>
          <a href="#main" className="inline-flex items-center gap-1.5 hover:text-lime">
            Back to top
            <ArrowUp className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
