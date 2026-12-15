import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

import { FlowChapter } from "@/components/chapters/Chapter";
import { Kinetic } from "@/components/experience/Kinetic";
import { Button } from "@/components/ui/Button";
import { featureIcons } from "@/components/ui/icons";
import { RexMark } from "@/components/ui/RexMark";
import { processSteps, services } from "@/data/services";
import { getProjectRefs } from "@/lib/content";

export function ServicesChapter() {
  return (
    <FlowChapter id="services" labelledBy="services-title" className="pt-6 md:pt-10">
      <Kinetic as="h2" mode="reveal" id="services-title" className="max-w-[16ch] section-title">
        What I can build for you.
      </Kinetic>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2">
        {services.map((s) => {
          const Icon = featureIcons[s.icon];
          return (
            <li key={s.title} className="flex flex-col panel p-6 sm:p-8">
              <span className="grid size-11 place-items-center rounded-full bg-lime">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-5 font-display text-xl font-black uppercase">{s.title}</h3>
              <p className="mt-2 text-graphite">{s.body}</p>
              <ul className="mt-4 mb-6 space-y-1.5">
                {s.points.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <Check className="mt-1 size-4 shrink-0" aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
              <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-rule pt-3 text-meta">
                <span className="text-graphite">Built before:</span>
                {getProjectRefs(s.projects).map((p) => (
                  <Link key={p.slug} href={`/projects/${p.slug}`} className="link">
                    {p.title}
                  </Link>
                ))}
              </p>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-20 font-display text-h2 font-black uppercase">
        How we&apos;ll work together
      </h3>
      <ol className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {processSteps.map((step, i) => (
          <li key={step.title} className="border-t-2 border-ink pt-4">
            <p className="font-display text-3xl font-black tabular-nums">{i + 1}</p>
            <h4 className="mt-2 text-lede font-bold">{step.title}</h4>
            <p className="mt-1.5 text-graphite">{step.body}</p>
          </li>
        ))}
      </ol>

      <div
        data-ground="black"
        className="group mt-16 flex flex-col gap-6 rounded-lg bg-paper p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div className="flex items-center gap-5">
          <RexMark className="hidden h-16 text-mark sm:block" />
          <div>
            <p className="font-display text-xl font-black uppercase">Have a project in mind?</p>
            <p className="mt-1 text-graphite">
              Tell me about it, and we can plan the next steps together.
            </p>
          </div>
        </div>
        <Button asChild className="shrink-0">
          <a href="#contact">
            Let&apos;s talk
            <ArrowRight aria-hidden />
          </a>
        </Button>
      </div>
    </FlowChapter>
  );
}
