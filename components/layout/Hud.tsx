"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import { useChapterIndex } from "@/components/experience/hooks";
import { openCommandPalette } from "@/components/layout/command-events";
import { Footprint, RexMark } from "@/components/ui/RexMark";
import { SectionLink } from "@/components/ui/SectionLink";
import { site } from "@/data/site";
import { chapters, navItemForChapter, navItems, sectionHref, type Ground } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const noop = () => () => {};
function useShortcutLabel() {
  return useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K"),
    () => "⌘K",
  );
}

type Under = { top: Ground; bottom: Ground; scrolling: boolean };

/**
 * The ground colour under two lines of the screen: near the top (for the top bar) and near
 * the bottom (for the footprint trail). Reads the page's full-width bands: home chapters
 * (data-chapter) and anything marked data-band, such as the footer. `scrolling` is true when
 * the band under the top bar scrolls (it isn't a pinned chapter), so text can pass beneath.
 */
function useGroundsUnderChrome() {
  const pathname = usePathname();
  const [grounds, setGrounds] = useState<Under>({
    top: "jungle",
    bottom: "jungle",
    scrolling: false,
  });

  useEffect(() => {
    let frame = 0;
    const at = (y: number) => {
      for (const el of document.querySelectorAll<HTMLElement>("[data-chapter], [data-band]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) return el;
      }
      return null;
    };
    const groundOf = (el: HTMLElement | null) =>
      (el?.dataset.ground as Ground | undefined) ?? "white";
    const update = () => {
      frame = 0;
      const topEl = at(32);
      const top = groundOf(topEl);
      const bottom = groundOf(at(window.innerHeight - 40));
      const scrolling = !topEl?.hasAttribute("data-pinned");
      setGrounds((g) =>
        g.top === top && g.bottom === bottom && g.scrolling === scrolling
          ? g
          : { top, bottom, scrolling },
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return grounds;
}

const pill =
  "flex h-10 items-center gap-2 rounded-full bg-black px-4 text-meta font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-lime hover:text-black";

/**
 * The chrome that frames every page: your logo top-left, search top-right, the
 * menu along the bottom. On the home page it also shows a trail of footprints, one per
 * chapter, filled in as you go.
 */
export function Hud() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const index = useChapterIndex();
  const shortcut = useShortcutLabel();
  const grounds = useGroundsUnderChrome();

  const chapter = chapters[index] ?? chapters[0];
  const next = chapters[index + 1];
  const activeNav = onHome
    ? navItemForChapter(chapter.id)
    : pathname.startsWith("/projects/")
      ? "work"
      : null;

  return (
    <>
      {/* Top bar */}
      <header
        data-ground={grounds.top}
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between gap-4 p-4 sm:p-6 print:hidden",
          // Over scrolling text, a soft fade in the ground colour keeps the logo clear.
          "before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-24 before:bg-linear-to-b before:from-paper before:from-35% before:to-transparent before:opacity-0 before:transition-opacity sm:before:h-28",
          grounds.scrolling && "before:opacity-100",
        )}
      >
        <Link
          href="/"
          className="group pointer-events-auto flex items-center gap-3 rounded-md"
          aria-label={`${site.fullName}, home`}
        >
          <RexMark className="h-10 w-auto text-mark sm:h-11" />
          <span className="hidden leading-tight sm:block" aria-hidden>
            <span className="block font-display text-sm font-black tracking-[0.02em] uppercase">
              {site.fullName}
            </span>
            <span className="block text-label text-graphite">{site.role}</span>
          </span>
        </Link>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-haspopup="dialog"
            aria-label="Search the site"
            className={cn(pill, "px-3 sm:px-4")}
          >
            <Search className="size-4" aria-hidden />
            <kbd className="hidden font-sans sm:inline">{shortcut}</kbd>
          </button>
        </div>
      </header>

      {/* Bottom-left: the footprint trail (home only). */}
      {onHome && (
        <div
          aria-hidden
          data-ground={grounds.bottom}
          className="pointer-events-none fixed bottom-6 left-6 z-40 hidden lg:block print:hidden"
        >
          <p className="flex items-center gap-0.5">
            {chapters.map((c, i) => (
              <Footprint
                key={c.id}
                className={cn(
                  "size-[1.125rem] transition-colors duration-300",
                  i % 2 === 0 ? "-translate-y-1 rotate-[80deg]" : "translate-y-1 rotate-[100deg]",
                  i <= index ? "text-mark" : "text-ink/20",
                )}
              />
            ))}
          </p>
          {next && (
            <p className="mt-2 text-label text-graphite">
              Next: <span className="font-semibold text-ink">{next.label}</span>
            </p>
          )}
        </div>
      )}

      {/* Bottom centre: the menu. */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-6 print:hidden"
      >
        <ul className="flex items-center gap-0.5 rounded-full bg-black p-1 ring-1 ring-white/15">
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <li key={item.id}>
                <SectionLink
                  href={sectionHref(item.id, onHome)}
                  aria-current={active ? (onHome ? "location" : "page") : undefined}
                  className={cn(
                    "flex h-9 items-center rounded-full px-3 text-meta font-semibold text-white/70 transition-colors hover:text-white sm:px-4",
                    active && "bg-lime text-black hover:text-black",
                  )}
                >
                  {item.label}
                </SectionLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom-right: availability. */}
      {site.availability.open && (
        <p
          data-ground={grounds.bottom}
          className="pointer-events-none fixed right-6 bottom-6 z-40 hidden items-center gap-2 text-label font-semibold xl:flex print:hidden"
        >
          <span aria-hidden className="size-2.5 rounded-full border-[1.5px] border-ink bg-lime" />
          {site.availability.short}
        </p>
      )}
    </>
  );
}
