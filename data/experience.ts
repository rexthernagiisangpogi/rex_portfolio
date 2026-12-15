// The short paragraph at the top of the resume page.
export const resumeSummary =
  "Mobile and AI developer who builds Android and cross-platform apps end to end, from the screens to the on-device models behind them. Projects include a Filipino Sign Language translator, an app that grades Arnis technique from a photo, and a tricycle booking app, built with Kotlin, React Native and Flutter. Open to internships and freelance work from June 2027.";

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

// TODO: your school, degree and years. The resume hides this section while it's empty.
export const education: { school: string; degree: string; start: string; end: string }[] = [];
