import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * A link that may point at a section on the same page. Bare "#hash" links render as plain
 * anchors so SmoothScroll can animate them; everything else goes through next/link.
 */
export function SectionLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  if (href.startsWith("#")) return <a href={href} {...props} />;
  return <Link href={href} {...props} />;
}
