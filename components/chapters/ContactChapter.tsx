import { FlowChapter } from "@/components/chapters/Chapter";
import { Kinetic } from "@/components/experience/Kinetic";
import { ContactForm } from "@/components/sections/ContactForm";
import { CopyEmail } from "@/components/sections/CopyEmail";
import { Badge } from "@/components/ui/Badge";
import { socialIcons } from "@/components/ui/icons";
import { site } from "@/data/site";

/** Chapter 10, back on lime. On wide screens the left half stays clear for your portrait. */
export function ContactChapter() {
  return (
    <FlowChapter id="contact" labelledBy="contact-title" className="pb-28 md:pb-32" scene>
      <div className="lg:ml-auto lg:w-[58%]">
        <Kinetic as="h2" mode="reveal" id="contact-title" className="section-title">
          Let&apos;s build something useful.
        </Kinetic>
        <p className="mt-5 max-w-lg text-read text-graphite">
          Hiring a developer, need help with an app, or want to collaborate? I&apos;d like to hear
          about it.
        </p>

        <div data-ground="white" className="mt-10 overflow-hidden rounded-lg bg-paper">
          <div className="space-y-5 p-6 sm:p-8">
            <div className="space-y-1">
              <Badge tone={site.availability.open ? "live" : "muted"}>
                {site.availability.text}
              </Badge>
              <p className="pl-4 text-meta text-graphite">
                Based in {site.location}. {site.timezoneLabel}.
              </p>
            </div>
            <CopyEmail email={site.email} />
            <ul className="flex gap-1">
              {site.socials.map((link) => {
                const Icon = socialIcons[link.icon];
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                      className="grid size-10 place-items-center rounded-full text-graphite transition-colors hover:bg-lime hover:text-ink"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="border-t border-rule p-6 sm:p-8">
            <ContactForm email={site.email} />
          </div>
        </div>
      </div>
    </FlowChapter>
  );
}
