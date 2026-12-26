/** The three colours a section can sit on, from the logo: see styles/globals.css. */
export type Ground = "jungle" | "black" | "white";

/**
 * The home page is a sequence of chapters. Their order here is their order on the page, and
 * each id is the chapter's anchor. The footprint trail, the "Next" label, the 3D camera path
 * and the ⌘K menu all read this list. `ground` is the chapter's colour; the top bar and the
 * 3D scene follow it.
 */
export const chapters = [
  { id: "home", label: "Home", ground: "jungle" },
  { id: "intro", label: "Intro", ground: "jungle" },
  { id: "proof", label: "Proof", ground: "jungle" },
  { id: "portal", label: "Projects", ground: "black" },
  { id: "work", label: "Work", ground: "black" },
  { id: "about", label: "About", ground: "white" },
  { id: "services", label: "Services", ground: "white" },
  { id: "skills", label: "Skills", ground: "white" },
  { id: "certificates", label: "Certificates", ground: "black" },
  { id: "journey", label: "Journey", ground: "white" },
  { id: "contact", label: "Contact", ground: "jungle" },
] as const satisfies readonly { id: string; label: string; ground: Ground }[];

export type ChapterId = (typeof chapters)[number]["id"];

export function groundOf(id: ChapterId): Ground {
  return chapters.find((c) => c.id === id)?.ground ?? "white";
}

export function chapterIndex(id: ChapterId) {
  return chapters.findIndex((c) => c.id === id);
}

/** The bottom menu: the five places most people want. */
export const navItems = [
  { id: "home", label: "Home", icon: "home" },
  { id: "work", label: "Work", icon: "projects" },
  { id: "about", label: "About", icon: "about" },
  { id: "skills", label: "Skills", icon: "skills" },
  { id: "contact", label: "Contact", icon: "contact" },
] as const satisfies readonly { id: ChapterId; label: string; icon: NavIcon }[];

/** Which menu item is lit while a chapter is on screen. */
export function navItemForChapter(id: ChapterId): (typeof navItems)[number]["id"] {
  switch (id) {
    case "home":
    case "intro":
    case "proof":
      return "home";
    case "portal":
    case "work":
      return "work";
    case "about":
    case "services":
      return "about";
    case "skills":
    case "certificates":
    case "journey":
      return "skills";
    case "contact":
      return "contact";
  }
}

export type NavIcon =
  "home" | "projects" | "about" | "services" | "skills" | "certificates" | "journey" | "contact";

/** Link to a home chapter. On the home page itself a bare hash keeps scrolling smooth. */
export function sectionHref(id: string, onHome: boolean) {
  if (id === "home") return onHome ? "#home" : "/";
  return onHome ? `#${id}` : `/#${id}`;
}
