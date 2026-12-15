// Everything personal lives here. Change these values first.
export const site = {
  name: "Rexther",
  fullName: "Rexther Macapanas",
  role: "Mobile and AI developer",
  // The big line on the home page. Keep it to one sentence.
  statement: "I build mobile apps that can see, listen and help people.",
  // One line under your name in the footer.
  tagline: "Mobile and AI developer building apps for real problems in the Philippines.",
  description:
    "Rexther Macapanas builds mobile apps with computer vision: a Filipino Sign Language translator, an Arnis grading app and a tricycle booking app.",
  // TODO: your town or city.
  location: "Philippines",
  timezoneLabel: "Philippine time, UTC+8",
  email: "rexthermacapanas20@gmail.com",
  // A photo of you, e.g. "/images/portrait.jpg". Leave null to show your initial instead.
  portrait: "/images/me/portrait-original.png" as string | null,
  // The head-and-shoulders photo at the top of the resume. Leave null to leave it out.
  headshot: "/images/me/resume-photo.jpg" as string | null,
  availability: {
    open: true,
    short: "Open to work",
    text: "Open to internships and freelance work from June 2027",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  resume: "/resume.pdf",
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
