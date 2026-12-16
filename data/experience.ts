// The job title under your name on the resume.
export const resumeRole = "Full Stack Developer";

// The short paragraph at the top of the resume.
export const resumeSummary =
  "Full stack developer and Computer Science student who builds mobile apps end to end, from the interface to the database, cloud functions and on-device AI. Projects include a Filipino Sign Language translator, an app that grades Arnis technique from a photo, and a tricycle booking app, built with Kotlin, React Native, Flutter and Firebase. Open to internships and freelance work from June 2027.";

// Skills on the resume. The home page has its own list in data/skills.ts.
export const resumeSkills = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Dart", "Kotlin", "Python"] },
  { group: "Frontend", items: ["React Native", "Flutter", "Android"] },
  {
    group: "Backend and data",
    items: [
      "Node.js",
      "Cloud Functions",
      "Cloud Firestore",
      "Firebase Authentication",
      "Cloud Storage",
    ],
  },
  { group: "AI and vision", items: ["MediaPipe", "TensorFlow Lite", "YOLO26n", "ML Kit"] },
  { group: "Tools", items: ["Git", "GitHub", "Jest", "Google Maps", "three.js"] },
];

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

// The resume hides this section while it's empty.
export const education: { school: string; degree: string; start: string; end: string }[] = [
  {
    school: "Biliran Province State University",
    degree: "BS Computer Science",
    start: "Aug 2023",
    end: "Present",
  },
];
