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

// The CV (/cv and /cv.docx) uses everything above, plus the longer text below.

// The profile at the top of the CV. One paragraph per entry.
export const cvProfile = [
  "Full stack developer and Computer Science student at Biliran Province State University. I build mobile apps from start to finish: the screens, the backend, and the machine learning models behind them.",
  "My apps start from problems in my community. Senyas translates Filipino Sign Language for Deaf signers, ArnisAssess helps PE teachers grade Arnis technique from a photo, and TODA-GO connects tricycle passengers with drivers on a live map. I train models in Python and run them on the phone, so recognition works without internet, and I protect data with server-checked roles and database rules.",
];

export const cvObjective =
  "To join a team as an intern or junior developer, building mobile and AI features that people rely on every day. Available from June 2027.";

// Personal details some employers in the Philippines expect on a CV, e.g.
// { term: "Date of birth", detail: "…" }, "Nationality", "Languages". The CV hides this
// section while it's empty.
export const cvPersonal: { term: string; detail: string }[] = [];

export const cvReferences = "Available on request.";
