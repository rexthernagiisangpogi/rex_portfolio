import { siteUrl } from "@/lib/site-url";

// Everything personal lives here. Change these values first.
export const site = {
  name: "Rexther",
  fullName: "Rexther Macapanas",
  role: "Mobile and AI developer",
  // The line on the share card. Keep it to one sentence.
  statement: "I build apps from start to finish to help people.",
  // One line under your name in the footer.
  tagline: "Mobile and AI developer building apps for real problems in the Philippines.",
  description:
    "Rexther Macapanas builds mobile apps with computer vision: a Filipino Sign Language translator, an Arnis grading app and a tricycle booking app.",
  // TODO: your town or city.
  location: "Philippines",
  timezoneLabel: "Philippine time, UTC+8",
  email: "rexthermacapanas20@gmail.com",
  // A photo of you, e.g. "/images/portrait.jpg". Leave null to show your initial instead.
  portrait: "/images/me/portrait.webp" as string | null,
  // The head-and-shoulders photo at the top of the resume. Leave null to leave it out.
  headshot: "/images/me/resume-photo.jpg" as string | null,
  availability: {
    open: true,
    short: "Open to work",
    text: "Open to internships and freelance work from June 2027",
  },
  url: siteUrl,
  // The live address printed on the resume, so a copy made on your computer still has it.
  publicUrl: "https://rexthermacapanas.vercel.app",
  resume: {
    pdf: "/resume.pdf",
    word: "/resume.docx",
    fileName: "Rexther-Macapanas-Resume",
    // The same resume on each paper size; made by `npm run resume:pdf`.
    paperSizes: [
      { label: "Short bond (8.5 × 11 in)", href: "/resume.pdf", suffix: "" },
      { label: "Long bond (8.5 × 13 in)", href: "/resume-long.pdf", suffix: "-Long" },
      { label: "A4", href: "/resume-a4.pdf", suffix: "-A4" },
    ],
  },
  cv: { pdf: "/cv.pdf", word: "/cv.docx", fileName: "Rexther-Macapanas-CV" },
  github: {
    username: "your-github-username",
    // The repo whose latest commit appears in the activity panel on the home page.
    repo: "my-portfolio",
  },
  socials: [
    { label: "GitHub", href: "https://github.com/your-github-username", icon: "github" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-profile", icon: "linkedin" },
  ],
} as const;

export type Site = typeof site;
export type SocialIcon = (typeof site.socials)[number]["icon"] | "email";
