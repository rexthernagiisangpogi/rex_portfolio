import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import { FlowChapter } from "@/components/chapters/Chapter";
import { Kinetic } from "@/components/experience/Kinetic";
import { certificates } from "@/data/certificates";
import { formatDate } from "@/lib/utils";

/** On black, each certificate sits on white like a specimen card in a museum case. */
export function CertificatesChapter() {
  return (
    <FlowChapter id="certificates" labelledBy="certificates-title" scenery="herd-night">
      <Kinetic as="h2" mode="reveal" id="certificates-title" className="max-w-[16ch] section-title">
        Certified and still learning.
      </Kinetic>

      <ul className="mt-12 grid gap-6 md:grid-cols-2">
        {certificates.map((c) => (
          <li key={c.title}>
            <a
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block h-full overflow-hidden panel transition-colors hover:bg-[#232322]"
            >
              {c.image && (
                <div className="relative m-3 aspect-[4/3] overflow-hidden rounded-md bg-white">
                  <Image
                    src={c.image}
                    alt={`${c.title} certificate`}
                    fill
                    sizes="(min-width: 768px) 40vw, 100vw"
                    className="object-contain p-4 transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="px-6 pt-3 pb-6">
                <div className="flex items-center justify-between gap-3 label">
                  <span className="text-lime">{c.kind}</span>
                  <time dateTime={c.date} className="text-graphite">
                    {formatDate(c.date, { month: "short" })}
                  </time>
                </div>
                <h3 className="mt-3 font-display text-lg leading-snug font-black uppercase">
                  {c.title}
                </h3>
                <p className="mt-1 text-meta text-graphite">{c.issuer}</p>
                <p className="mt-3 text-graphite">{c.description}</p>
                <p className="mt-5 inline-flex items-center gap-1.5 font-semibold group-hover:text-lime">
                  View certificate
                  <ArrowUpRight className="size-4" aria-hidden />
                </p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </FlowChapter>
  );
}
