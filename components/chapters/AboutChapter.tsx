import Link from "next/link";

import { FlowChapter } from "@/components/chapters/Chapter";
import { Kinetic } from "@/components/experience/Kinetic";
import { featureIcons } from "@/components/ui/icons";
import { about } from "@/data/about";
import { certificates } from "@/data/certificates";
import { strengths } from "@/data/strengths";
import { getProjectRefs, getProjects, getSkillCount } from "@/lib/content";

export function AboutChapter() {
  const stats = [
    { value: getProjects().length, label: "Apps built" },
    { value: getSkillCount(), label: "Skills and tools" },
    { value: certificates.length, label: "Certificates" },
  ];

  return (
    <FlowChapter id="about" labelledBy="about-title" scenery="herd">
      <Kinetic as="h2" mode="reveal" id="about-title" className="max-w-[14ch] section-title">
        Built for real people.
      </Kinetic>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="text-lede">{about.lede}</p>
          <p className="mt-5 max-w-read text-read text-graphite">{about.body}</p>
          <dl className="mt-10 grid grid-cols-3 border-t-2 border-ink">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse pt-4 pr-3">
                <dt className="mt-1 label text-graphite">{s.label}</dt>
                <dd className="font-display text-[clamp(2.2rem,1.6rem+2vw,3.5rem)] leading-none font-black tabular-nums">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <dl className="divide-y divide-rule panel px-6 sm:px-8">
          {about.facts.map((f) => (
            <div key={f.term} className="py-4">
              <dt className="label text-graphite">{f.term}</dt>
              <dd className="mt-1">{f.detail}</dd>
            </div>
          ))}
          <div className="py-4">
            <dt className="label text-graphite">Interests</dt>
            <dd className="mt-2 flex flex-wrap gap-2">
              {about.interests.map((i) => (
                <span key={i} className="rounded-full bg-white px-3 py-0.5 text-meta">
                  {i}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </div>

      <h3 className="mt-20 font-display text-h2 font-black uppercase">{strengths.heading}</h3>
      <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {strengths.values.map((v) => {
          const Icon = featureIcons[v.icon];
          return (
            <li key={v.title} className="flex flex-col border-t-2 border-ink pt-4">
              <Icon className="size-6" aria-hidden />
              <h4 className="mt-4 text-lede font-bold">{v.title}</h4>
              <p className="mt-2 mb-4 text-graphite">{v.body}</p>
              <p className="mt-auto flex flex-wrap gap-x-3 gap-y-1 text-meta">
                {getProjectRefs(v.projects).map((p) => (
                  <Link key={p.slug} href={`/projects/${p.slug}`} className="link">
                    {p.title}
                  </Link>
                ))}
              </p>
            </li>
          );
        })}
      </ul>
    </FlowChapter>
  );
}
