import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { RexMark } from "@/components/ui/RexMark";

export default function NotFound() {
  return (
    <div data-band data-ground="jungle" className="bg-paper">
      <div className="frame flex min-h-dvh flex-col justify-center gap-10 pt-28 pb-32 sm:flex-row sm:items-center sm:justify-start">
        <RexMark className="h-40 w-auto self-start text-mark sm:h-56 sm:self-center" />
        <div>
          <h1 className="font-display text-h1 font-black uppercase">This page went extinct.</h1>
          <p className="mt-4 max-w-md text-graphite">
            It doesn&apos;t exist. The link may be old, or the project may have moved. Try the
            project list, or press ⌘K to search the site.
          </p>
          <Button asChild className="mt-8">
            <Link href="/#work">See all projects</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
