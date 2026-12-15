// "Why work with me" on the home page. Project references use the case study's file name
// (its slug), so the links stay correct if you rename a project's title.
type Strength = {
  icon: string;
  title: string;
  body: string;
  projects: string[];
  /** Optional: show a link (e.g. your GitHub) instead of the project chips. */
  link?: { label: string; href: string };
};

export const strengths: {
  heading: string;
  intro: string;
  stats: { value: string; label: string }[];
  values: Strength[];
} = {
  heading: "What I bring to your team.",
  intro:
    "Good software is more than code that runs. It should work for the people who use it, on the phones they actually have, and be easy for the next developer to change. Here is what you get when we work together.",
  stats: [
    { value: "3", label: "Mobile apps built" },
    { value: "On-device AI", label: "Vision that runs offline" },
    { value: "4 languages", label: "English, Filipino, Cebuano, Waray" },
  ],
  values: [
    {
      icon: "zap",
      title: "Machine learning that ships",
      body: "I train models in Python and run them on the phone, so recognition works without internet.",
      projects: ["senyas", "arnisassess"],
    },
    {
      icon: "users",
      title: "Built for real people",
      body: "Deaf signers, PE teachers and tricycle drivers: each app starts from a real problem in the community.",
      projects: ["senyas", "arnisassess", "toda-go"],
    },
    {
      icon: "code",
      title: "Quick to learn new tools",
      body: "Kotlin, React Native, Flutter, MediaPipe, three.js: I learn what the project needs and get a working version first.",
      projects: ["toda-go", "senyas"],
    },
    {
      icon: "handshake",
      title: "Secure by default",
      body: "Server-checked roles and database rules, so users only see and change what they're allowed to.",
      projects: ["arnisassess", "toda-go"],
    },
  ],
};
