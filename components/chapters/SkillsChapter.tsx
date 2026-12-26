import { ChapterLede, FlowChapter } from "@/components/chapters/Chapter";
import { Kinetic } from "@/components/experience/Kinetic";
import { skills } from "@/data/skills";
import { getSkillUsage } from "@/lib/content";

export function SkillsChapter() {
  return (
    <FlowChapter id="skills" labelledBy="skills-title" scenery="grazers" className="pt-6 md:pt-10">
      <Kinetic as="h2" mode="reveal" id="skills-title" className="section-title">
        Skills and tools.
      </Kinetic>
      <ChapterLede>
        Everything I use to take an app from idea to launch. The number on a tool shows how many
        projects on this site use it.
      </ChapterLede>

      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {skills.map((group) => (
          <div key={group.group} className="panel p-6 sm:p-8">
            <h3 className="font-display text-lg font-black uppercase">{group.group}</h3>
            <p className="mt-1 text-meta text-graphite">{group.note}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {group.items.map((item) => {
                const used = getSkillUsage(item);
                return (
                  <li
                    key={item}
                    title={
                      used.length ? `Used in ${used.map((p) => p.title).join(", ")}` : undefined
                    }
                    className="inline-flex h-9 items-center gap-2 rounded-full bg-white pr-1.5 pl-3.5 data-[solo=true]:pr-3.5"
                    data-solo={used.length === 0}
                  >
                    {item}
                    {used.length > 0 && (
                      <span className="grid h-6 min-w-6 place-items-center rounded-full bg-lime px-1.5 text-label font-bold tabular-nums">
                        <span className="sr-only">, used in </span>
                        {used.length}
                        <span className="sr-only">
                          {" "}
                          {used.length === 1 ? "project" : "projects"}
                        </span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </FlowChapter>
  );
}
