import { ArrowUpRight } from "lucide-react";

import { site } from "@/data/site";
import { getContributions, getLastCommit } from "@/lib/github";
import { timeAgo } from "@/lib/utils";

const LEVEL_CLASS = ["bg-rule", "bg-lime/45", "bg-lime/75", "bg-lime", "bg-black"] as const;

const MONTH = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/**
 * GitHub activity: a year of contributions (needs GITHUB_TOKEN) and the latest commit to
 * this site's repo. Renders nothing until site.github.username is set.
 */
export async function Activity() {
  const [calendar, commit] = await Promise.all([getContributions(), getLastCommit()]);
  if (!calendar && !commit) return null;

  const profile = `https://github.com/${site.github.username}`;

  // A month label over the first week that starts in a new month.
  const monthLabels = calendar?.weeks.map((week, i) => {
    const month = MONTH.format(new Date(week[0].date));
    const prev = i > 0 ? MONTH.format(new Date(calendar.weeks[i - 1][0].date)) : null;
    return month !== prev && i < calendar.weeks.length - 2 ? month : "";
  });

  return (
    <section aria-label="GitHub activity" className="mt-14 panel p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="text-ink">
          {calendar
            ? `${calendar.total.toLocaleString("en-US")} contributions in the last year`
            : "Latest on GitHub"}
        </p>
        <a
          href={profile}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-meta text-graphite hover:text-ink"
        >
          @{site.github.username}
          <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
      </div>

      {calendar && monthLabels && (
        <div className="mt-5 overflow-x-auto" data-lenis-prevent>
          <div className="min-w-[34rem]">
            <div
              aria-hidden
              className="grid gap-[3px] text-[0.6875rem] text-graphite"
              style={{ gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(0, 1fr))` }}
            >
              {monthLabels.map((label, i) => (
                <span key={i} className="h-4 overflow-visible whitespace-nowrap">
                  {label}
                </span>
              ))}
            </div>
            <div
              role="img"
              aria-label={`Contribution graph: ${calendar.total} contributions in the last year.`}
              className="mt-1 grid grid-flow-col grid-rows-7 gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(0, 1fr))` }}
            >
              {calendar.weeks.map((week, wi) =>
                week.map((day) => (
                  <span
                    key={day.date}
                    title={`${day.count} on ${day.date}`}
                    style={
                      wi === 0 ? { gridRowStart: new Date(day.date).getUTCDay() + 1 } : undefined
                    }
                    className={`aspect-square rounded-[2px] ${LEVEL_CLASS[day.level]}`}
                  />
                )),
              )}
            </div>
          </div>
          <div
            aria-hidden
            className="mt-3 flex items-center justify-end gap-1 text-[0.6875rem] text-graphite"
          >
            Less
            {LEVEL_CLASS.map((c) => (
              <span key={c} className={`size-2.5 rounded-[2px] ${c}`} />
            ))}
            More
          </div>
        </div>
      )}

      {commit && (
        <p className="mt-4 border-t border-rule pt-4 text-meta text-graphite">
          Last commit to this site {timeAgo(commit.date)}:{" "}
          <a href={commit.url} className="text-ink link" target="_blank" rel="noopener noreferrer">
            {commit.message}
          </a>
        </p>
      )}
    </section>
  );
}
