import { site } from "@/data/site";

export type LastCommit = {
  message: string;
  url: string;
  date: string;
  repo: string;
};

/**
 * Latest commit on the portfolio repo, for the status line.
 * Cached for an hour. Returns null when GitHub is unreachable or the repo isn't set up,
 * so the status line simply leaves the commit out.
 */
export async function getLastCommit(): Promise<LastCommit | null> {
  const { username, repo } = site.github;
  if (!username || username === "your-github-username") return null;

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const res = await fetch(`https://api.github.com/repos/${username}/${repo}/commits?per_page=1`, {
      headers,
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const [commit] = (await res.json()) as {
      html_url: string;
      commit: { message: string; author: { date: string } };
    }[];
    if (!commit) return null;
    return {
      message: commit.commit.message.split("\n")[0],
      url: commit.html_url,
      date: commit.commit.author.date,
      repo: `${username}/${repo}`,
    };
  } catch {
    return null;
  }
}

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
export type ContributionCalendar = { total: number; weeks: ContributionDay[][] };

const LEVELS: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

/**
 * The past year of contributions, for the activity graph. GitHub only serves this through
 * its GraphQL API, which needs a token (GITHUB_TOKEN, no scopes required). Returns null
 * without one, and the graph is left out.
 */
export async function getContributions(): Promise<ContributionCalendar | null> {
  const { username } = site.github;
  const token = process.env.GITHUB_TOKEN;
  if (!token || !username || username === "your-github-username") return null;

  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
    }
  }`;

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login: username } }),
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: {
        user?: {
          contributionsCollection: {
            contributionCalendar: {
              totalContributions: number;
              weeks: {
                contributionDays: {
                  date: string;
                  contributionCount: number;
                  contributionLevel: string;
                }[];
              }[];
            };
          };
        };
      };
    };
    const calendar = json.data?.user?.contributionsCollection.contributionCalendar;
    if (!calendar) return null;
    return {
      total: calendar.totalContributions,
      weeks: calendar.weeks.map((w) =>
        w.contributionDays.map((d) => ({
          date: d.date,
          count: d.contributionCount,
          level: LEVELS[d.contributionLevel] ?? 0,
        })),
      ),
    };
  } catch {
    return null;
  }
}
