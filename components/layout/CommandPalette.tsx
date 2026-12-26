"use client";

import { Command } from "cmdk";
import { useLenis } from "lenis/react";
import { ArrowUpRight, Copy, FileText, FolderOpen, Mail } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { OPEN_COMMAND_PALETTE } from "@/components/layout/command-events";
import { navIcons } from "@/components/ui/icons";
import { site } from "@/data/site";
import { chapters, type ChapterId, type NavIcon } from "@/lib/navigation";

/** The chapters worth jumping to, with their menu icons. */
const destinations = chapters.flatMap((c) => {
  const icons: Partial<Record<ChapterId, NavIcon>> = {
    home: "home",
    work: "projects",
    about: "about",
    services: "services",
    skills: "skills",
    certificates: "certificates",
    journey: "journey",
    contact: "contact",
  };
  const icon = icons[c.id];
  return icon ? [{ id: c.id, label: c.label, icon }] : [];
});

export type PaletteProject = { slug: string; title: string; typeLabel: string };

export function CommandPalette({ projects }: { projects: PaletteProject[] }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();

  /** Scroll to a home section, or go to the home page and land on it. */
  const goToSection = (id: string) => {
    if (pathname !== "/") return router.push(id === "home" ? "/" : `/#${id}`);
    const target = document.getElementById(id);
    if (!target) return;
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView();
    history.replaceState(null, "", id === "home" ? "/" : `#${id}`);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_COMMAND_PALETTE, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_COMMAND_PALETTE, onOpen);
    };
  }, []);

  const run = (action: () => void) => {
    setOpen(false);
    action();
  };

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setCopied(false);
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Site menu"
      loop
      overlayClassName="fixed inset-0 z-[80] bg-black/40 backdrop-blur-[2px]"
      contentClassName="fixed left-1/2 top-[12vh] z-[80] w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-lg bg-paper shadow-[0_24px_60px_-20px_rgb(17_17_17/0.45)]"
    >
      <Command.Input
        placeholder="Go to a section or project…"
        className="h-14 w-full border-b border-rule bg-transparent px-5 text-ink outline-none placeholder:text-graphite"
      />
      <Command.List data-lenis-prevent className="max-h-[min(26rem,60vh)] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-6 text-graphite">
          Nothing matches. Try a project name or a section like “skills”.
        </Command.Empty>

        <Group heading="Sections">
          {destinations.map((item) => {
            const Icon = navIcons[item.icon];
            return (
              <Item key={item.id} onSelect={() => run(() => goToSection(item.id))} icon={<Icon />}>
                {item.label}
              </Item>
            );
          })}
          <Item onSelect={() => run(() => router.push("/resume"))} icon={<FileText />}>
            Resume
          </Item>
          <Item onSelect={() => run(() => router.push("/cv"))} icon={<FileText />}>
            Curriculum Vitae (CV)
          </Item>
        </Group>

        <Group heading="Projects">
          {projects.map((p) => (
            <Item
              key={p.slug}
              value={`${p.title} ${p.typeLabel}`}
              onSelect={() => run(() => router.push(`/projects/${p.slug}`))}
              icon={<FolderOpen />}
              hint={p.typeLabel}
            >
              {p.title}
            </Item>
          ))}
        </Group>

        <Group heading="Actions">
          <Item
            onSelect={() => {
              navigator.clipboard.writeText(site.email).then(() => setCopied(true));
            }}
            icon={<Copy />}
            hint={copied ? "Copied" : site.email}
          >
            Copy email address
          </Item>
          <Item
            onSelect={() => run(() => (window.location.href = `mailto:${site.email}`))}
            icon={<Mail />}
          >
            Write an email
          </Item>
          {site.socials.map((link) => (
            <Item
              key={link.href}
              onSelect={() => run(() => window.open(link.href, "_blank", "noopener"))}
              icon={<ArrowUpRight />}
            >
              Open {link.label}
            </Item>
          ))}
        </Group>
      </Command.List>
    </Command.Dialog>
  );
}

function Group({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <Command.Group
      heading={heading}
      className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-meta [&_[cmdk-group-heading]]:text-graphite"
    >
      {children}
    </Command.Group>
  );
}

function Item({
  children,
  icon,
  hint,
  value,
  onSelect,
}: {
  children: ReactNode;
  icon: ReactNode;
  hint?: string;
  value?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-ink data-[selected=true]:bg-accent data-[selected=true]:text-accent-ink [&_svg]:size-4 [&_svg]:opacity-70"
    >
      <span aria-hidden>{icon}</span>
      <span className="flex-1">{children}</span>
      {hint && <span className="text-meta opacity-70">{hint}</span>}
    </Command.Item>
  );
}
