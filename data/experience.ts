// The job title under your name on the resume.
export const resumeRole = "Full Stack Developer";

export type Role = {
  role: string;
  org: string;
  location: string;
  start: string; // "2025-06"
  end?: string; // omit for current roles
  summary: string;
  highlights: string[];
};

// TODO: add jobs, internships or org roles. The resume hides this section while it's empty.
export const experience: Role[] = [];
