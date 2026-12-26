import { PinnedChapter } from "@/components/chapters/Chapter";
import { Kinetic } from "@/components/experience/Kinetic";
import { certificates } from "@/data/certificates";

const big =
  "block font-display text-section font-black uppercase leading-[0.95] tracking-[-0.015em]";
const small = "block text-[clamp(1.4rem,0.9rem+2vw,2.6rem)] font-light leading-tight";

const list =
  "flex flex-wrap justify-end gap-x-6 gap-y-1 font-display text-[clamp(0.85rem,0.7rem+0.6vw,1.15rem)] font-extrabold uppercase";

const builtWith = ["Kotlin", "React Native", "Flutter", "MediaPipe", "TensorFlow Lite", "Firebase"];

/** Chapter 2: "work worth putting my name on", with the tools and the people who certified me. */
export function ProofChapter() {
  const issuers = [...new Set(certificates.flatMap((c) => c.issuer.split(" and ")))];
  return (
    <PinnedChapter
      id="proof"
      length={3.4}
      stops={[0.5]}
      label="Proof"
      className="items-end justify-center text-right"
    >
      <div className="max-w-[46rem]">
        <Kinetic as="h2" mode="pinned">
          <span className={big}>Work worth</span>
          <span className={small}>putting my</span>
          <span className={big}>name on.</span>
        </Kinetic>
        <Kinetic as="div" mode="pinned" className="mt-10 space-y-2">
          <p className="label text-graphite">Built with</p>
          <ul className={list}>
            {builtWith.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="pt-4 label text-graphite">Certified by</p>
          <ul className={list}>
            {issuers.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Kinetic>
      </div>
    </PinnedChapter>
  );
}
