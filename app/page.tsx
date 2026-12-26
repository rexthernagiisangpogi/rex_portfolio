import type { Metadata } from "next";

import { AboutChapter } from "@/components/chapters/AboutChapter";
import { CertificatesChapter } from "@/components/chapters/CertificatesChapter";
import { ContactChapter } from "@/components/chapters/ContactChapter";
import { HomeChapter } from "@/components/chapters/HomeChapter";
import { IntroChapter } from "@/components/chapters/IntroChapter";
import { JourneyChapter } from "@/components/chapters/JourneyChapter";
import { PortalChapter } from "@/components/chapters/PortalChapter";
import { ProofChapter } from "@/components/chapters/ProofChapter";
import { ServicesChapter } from "@/components/chapters/ServicesChapter";
import { SkillsChapter } from "@/components/chapters/SkillsChapter";
import { WorkChapter } from "@/components/chapters/WorkChapter";
import { Experience } from "@/components/experience/Experience";
import { getProjects } from "@/lib/content";

// Tells Google this is the page's one address, so ?query or #section links don't count as copies.
export const metadata: Metadata = { alternates: { canonical: "/" } };

// GitHub activity refreshes hourly.
export const revalidate = 3600;

/**
 * One long scroll through eleven chapters, in the order of `chapters` in lib/navigation.ts.
 * The 3D scene behind them (components/experience) reads the scroll position to move its camera.
 */
export default function HomePage() {
  // Each project's screen in the Work chapter: the cover, and the app recording on a phone.
  const screens = getProjects().map((p) => ({
    slug: p.slug,
    title: p.title,
    image: p.cover,
    demo: p.demo?.src,
  }));

  return (
    <>
      <Experience projects={screens} />
      <HomeChapter />
      <IntroChapter />
      <ProofChapter />
      <PortalChapter />
      <WorkChapter />
      <AboutChapter />
      <ServicesChapter />
      <SkillsChapter />
      <CertificatesChapter />
      <JourneyChapter />
      <ContactChapter />
    </>
  );
}
