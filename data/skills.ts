// Skills, grouped. The home page counts how many case studies list each item in their
// `tools` frontmatter (matching is case-insensitive), so keep the names the same in both.
export const skills = [
  {
    group: "Languages",
    note: "What I write code in.",
    items: ["Kotlin", "TypeScript", "Dart", "Python"],
  },
  {
    group: "Mobile",
    note: "What I build apps with.",
    items: ["Android", "React Native", "Flutter"],
  },
  {
    group: "AI and vision",
    note: "How my apps see and understand.",
    items: ["MediaPipe", "TensorFlow Lite", "YOLO26n", "ML Kit", "three.js"],
  },
  {
    group: "Backend and tools",
    note: "Where the data lives, and how I ship.",
    items: ["Firebase", "Google Maps", "Git", "GitHub", "Jest"],
  },
] as const;

export const allSkills = skills.flatMap((g) => g.items);
