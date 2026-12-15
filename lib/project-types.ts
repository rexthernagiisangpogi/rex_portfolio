// Shared by velite.config.ts (validation) and the app (filters, labels).
export const PROJECT_TYPES = ["mobile", "vision", "web"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const projectTypeLabels: Record<ProjectType, string> = {
  mobile: "Mobile app",
  vision: "Computer vision",
  web: "Web app",
};
