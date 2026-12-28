# Rexther Macapanas, portfolio

A personal portfolio built with Next.js 16 (App Router), Tailwind CSS 4, MDX case studies and a
WebGL scene (React Three Fiber and GSAP).

The look comes from the Rex R logo: a T-Rex head shaped into an R, lime on black, with white
for reading. The home page is a cinematic scroll through eleven chapters. Behind them, one 3D
scene stays on screen and its camera walks along a route as you scroll:

| Chapter         | What happens                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Gate            | The logo fills with black while the scene loads, then "Enter the portfolio" zooms through the Rex's eye.                                         |
| Home            | Your name, huge, black on lime, over your photo. As you scroll, the logo leans, opens its mouth, eats the other letters and runs off the screen. |
| Intro, Proof    | Big statements that rise in and slide out beside your photo, which sinks away before the T-Rex.                                                  |
| Portal          | A T-Rex made of halftone dots walks in from below, seen from above then from behind, and bursts apart at the projects.                           |
| Work            | Your projects on curved screens over a lime dig-site grid; scrolling turns the ring. Click a screen to open it, or its phone to try the app.     |
| About … Journey | Normal scrolling sections on white (certificates on black). The journey is a trail of footprints.                                                |
| Contact         | Back on lime: you again, full length, beside the contact form (hidden on phones, where there's no room).                                         |

The footer is black with a row of teeth along its top edge and the full logo. On wide screens a
trail of footprints in the bottom-left corner fills in as you move through the chapters.

Other routes: `/projects/[slug]` (one case study each), `/resume` and `/cv`. Old URLs (`/work`, `/about`,
`/now`, `/contact`) redirect to the matching chapter (see `next.config.ts`).

With reduced motion turned on, or without WebGL, there is no gate and no 3D: the chapters show
on their own ground colours, and the home chapter shows your photo as a plain image.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the keys you need
npm run dev                  # http://localhost:3000
```

| Script              | What it does                                                             |
| ------------------- | ------------------------------------------------------------------------ |
| `npm run dev`       | Builds the content, then starts the dev server. MDX changes reload live. |
| `npm run build`     | Builds the content and the production site.                              |
| `npm run lint`      | ESLint (Next.js core web vitals + TypeScript rules).                     |
| `npm run typecheck` | TypeScript, no output.                                                   |
| `npm run format`    | Prettier, with Tailwind class sorting.                                   |

## Make it yours

Every word on the home page comes from a file in `data/` or `content/`. Your projects, certificates
and name are real; lines marked `TODO` still need your details (email, links, town, school).

1. **`data/site.ts`**: name, role, email, availability, social links and your GitHub username.
2. **`data/about.ts`**: the intro under the statement, the About text, facts and interests.
3. **`data/strengths.ts`**: the "What I bring to your team" panel and its four cards.
4. **`data/services.ts`**: the four services and the four-step process.
5. **`data/skills.ts`**: skills by group. The count next to a skill is how many projects list it in their `tools`.
6. **`data/certificates.ts`**: certificates and awards, with optional images in `public/images/certificates/`.
7. **`data/journey.ts`**: the timeline. The last entry is where you're headed next.
   - **Your photos** are `public/images/me/portrait.webp` (waist up, home page) and `portrait-full.webp` (head to toe, contact). Both have transparent backgrounds. The resume has its own, `resume-photo.jpg`.
8. **`data/experience.ts`**: the resume title, summary, skills, roles and education.
9. **`content/work/*.mdx`**: one file per project. The three included projects are samples; replace them.
10. **The resume and CV** are the `/resume` and `/cv` pages. After changing the resume, run `npm run resume:pdf` (with the site running) to refresh the PDFs for short bond, long bond and A4 paper (`public/resume.pdf`, `resume-long.pdf`, `resume-a4.pdf`). The Print button on either page fits whatever paper is chosen in the print window. `public/cv.pdf` is your own CV file: replace it to update the CV download. The Word files, `/resume.docx` and `/cv.docx`, are made from the same data on every build. The CV's text is in `data/cv.ts`.
11. **`public/images/work/<slug>/`**: screenshots for each project. PNG, JPG and WebP are optimised by `next/image`; SVG is served as-is.

The sidebar's sections, groups and counts are set in `lib/navigation.ts`. To add a home section, add it there and give its `<section>` the same `id`.

### The live apps

Each project page opens with a phone: first a looping recording, then, once the visitor presses a
"Try" button, the app itself in the same frame (full screen on phones). The `app` block in a
project's frontmatter turns this on. The apps are static files in `public/apps/`, built from each
app's own source by the scripts in `playground/`. Rebuild one after changing the app:

| App         | What runs in the browser                                                                                            | Rebuild                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| ArnisAssess | The React Native app itself, with its pose model and grading.                                                       | `cd playground/arnisassess && npm install && npm run build` |
| TODA-GO     | The Flutter app itself. A pretend driver answers bookings; the map is OpenStreetMap.                                | `bash playground/toda-go/build.sh` (needs Flutter 3.35)     |
| Senyas      | A web version of the Kotlin app, with its text, icons, clips and landmark word model (not its second, YOLO, model). | `cd playground/senyas && npm install && npm run build`      |

None of them touch your real Firebase projects: accounts, students and riders are made up (see
`shims/seed.ts` and `demo.dart`) and everything is forgotten when the page closes. Camera pictures
are read on the visitor's device. By default the scripts look for the sources in `~/ArnisAssess`,
`~/senyas` and `~/Downloads/TODA-GO-main`; set `ARNIS_SRC`, `SENYAS_SRC` or `TODA_SRC` to change that.

### Add a project

Create `content/work/my-project.mdx`. The file name becomes the URL (`/projects/my-project`).

```mdx
---
title: My project
tagline: Ferry trip planner # a few words, shown on the project card
summary: One or two sentences on what it is and who it helps. # max 320 characters
type: product # product | web | brand (edit lib/project-types.ts to add more)
date: 2026-11-01 # sorts the list; the year is shown
role: Lead designer
team: 2 designers, 1 engineer # optional
duration: 8 weeks # optional
status: Shipped # optional
tags: [Field research, Mobile app] # optional chips under the summary
tools: [Figma, Next.js] # also feeds the skill counts on the home page
cover: /images/work/my-project/cover.png
coverAlt: What the cover image shows, for screen readers.
coverCaption: "Optional caption under the cover" # quote it if it contains a colon
outcome: The one result you want people to remember. # optional
links: # optional
  live: https://example.com
  repo: https://github.com/you/repo
featured: true # listed first on the home page
draft: false # drafts only appear in development
---

## The problem

Write the case study in Markdown.
```

Each `##` heading starts a section: on wider screens the heading sits in a narrow column to the left of its text, and the headings make up the "On this page" list.

The frontmatter is validated by Velite (`velite.config.ts`). A missing or wrong field stops the build with a message naming the file.

### Components you can use in a case study

```mdx
<Figure
  src="/images/work/my-project/flow.png"
  alt="..."
  caption="Optional caption"
  width={1600}
  height={1000}
/>

<Callout title="Key insight">Short, important point.</Callout>

<BeforeAfter
  before="/images/work/my-project/before.png"
  after="/images/work/my-project/after.png"
  beforeAlt="..."
  afterAlt="..."
/>
```

Add your own in `components/mdx/` and register them in `components/mdx/MDXContent.tsx`.

## Environment variables

| Name                   | Needed for                                                                                                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`       | The contact form. Without it the form tells visitors to email you directly.                                                                                                   |
| `CONTACT_FROM_EMAIL`   | Sender address on a domain you verified in Resend, e.g. `Portfolio <hello@yourdomain.com>`. Until then Resend's test sender only delivers to your own Resend account address. |
| `GITHUB_TOKEN`         | Optional. Turns on the contribution graph on the home page (any token, no scopes needed) and raises the API limit for the "last commit" line.                                 |
| `NEXT_PUBLIC_SITE_URL` | Your production URL, for the sitemap and share images. Optional on Vercel, which fills in its own production domain.                                                          |

Messages go to `site.email` in `data/site.ts`, with the visitor's address as reply-to.

## Design system

Tokens live in `styles/globals.css`. The colours are the logo's:

| Colour | Value     | Use                                                         |
| ------ | --------- | ----------------------------------------------------------- |
| Lime   | `#d8f15a` | The logo's ground: the home and contact chapters, buttons   |
| Black  | `#111111` | The logo's mark: text, the T-Rex walk and works, the footer |
| White  | `#ffffff` | Reading: about, services, skills, journey, project pages    |

Every section sits on one of three grounds, set with `data-ground="lime" | "black" | "white"`
(white is the default). A ground sets the semantic tokens, so the same utilities work on all
three: `paper` (the ground), `paper-raised` (cards), `ink` (text), `graphite` (secondary text),
`rule` (hairlines), `accent` and `accent-ink` (button fill and its text), `mark` (the logo's
colour on that ground). Home chapters take their ground from `lib/navigation.ts`, and the top
bar switches colour to match whatever band is under it.

- **Archivo** for everything: wide and black (`font-display`) for names and titles, normal width
  for reading. Geist Mono only for code. `assets/fonts/` holds two cuts of Archivo for the share
  image.
- `components/ui/RexMark.tsx` is the logo as SVG (`RexMark`, with a waving arm inside any
  `group` element; `simple` drops the teeth and arm for small sizes) and the `Footprint` glyph.
- `panel` is a card in the ground's raised colour; `section-title` is a chapter heading;
  `label` is a small label; `highlight` puts a lime marker stroke behind text; `bite` adds the
  row of teeth along an element's top edge.
- Type sizes: `text-label`, `text-meta`, `text-ui`, `text-read`, `text-lede`, `text-h2`, `text-h1`, `text-section`, `text-display`. If you add one, add it to `lib/utils.ts` too, or `cn()` will treat it as a colour.

### How the 3D experience fits together

- `lib/navigation.ts` lists the chapters in page order. Each chapter's `<section>` has a matching `id` and `data-chapter`.
- `components/experience/ScrollDriver.tsx` turns the scroll position into a chapter position (`xp.c`: 2.5 means halfway through chapter 2).
- `components/experience/scene/path.ts` is the camera route: a key per chapter position. Change a key to move the camera.
- `components/experience/scene/` holds the pieces: `Portrait` (your two cut-out photos), `TRex` (the walking dot T-Rex, lofted from cross-sections and rigged with a small skeleton), `Backdrop` (the dig-site grid and lime spores) and `Screens` (the project screens). `Scene.tsx` fades the background between lime and black with the chapters.
- `components/experience/Kinetic.tsx` animates headings with GSAP SplitText, tied to scrolling.
- `components/chapters/` holds the content of each chapter.

## Structure

```
app/            routes, API route, sitemap, robots, share image
components/
  chapters/     the home page chapters
  experience/   the 3D scene, scroll driver, entry gate and kinetic text
  layout/       Hud, Footer, CommandPalette (⌘K), SmoothScroll
  sections/     ContactForm, CopyEmail, TableOfContents, GitHub Activity
  ui/           Button, Badge, Tag, icons
  mdx/          Figure, Callout, BeforeAfter, MDXContent
  email/        ContactEmail (React Email)
content/        MDX projects
data/           everything the home page and resume say
lib/            content loading, navigation, GitHub, helpers
styles/         Tailwind and design tokens
```

Generated content is written to `.velite/` and imported as `#site/content`. Don't edit it by hand.

## Deploy

Push to GitHub and import the repo in [Vercel](https://vercel.com/new). Add the environment variables, then enable **Analytics** and **Speed Insights** in the project dashboard (the components are already in `app/layout.tsx`).

## Before launch

- [ ] Replace every sample project, image and the placeholder resume
- [ ] Set your real email, links and GitHub username in `data/site.ts`, and replace every file in `data/`
- [ ] Verify a sending domain in Resend and send yourself a test message
- [ ] Lighthouse: 90+ in every category, on mobile
- [ ] axe DevTools: no violations on every page, in light and dark mode
- [ ] Keyboard only: reach every sidebar link, open the mobile menu, open ⌘K, submit the contact form
- [ ] Check the share image at `/opengraph-image`
