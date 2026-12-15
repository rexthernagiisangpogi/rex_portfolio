import * as runtime from "react/jsx-runtime";
import type { ComponentType } from "react";

import { BeforeAfter } from "@/components/mdx/BeforeAfter";
import { Callout } from "@/components/mdx/Callout";
import { Figure } from "@/components/mdx/Figure";

const components = { Figure, Callout, BeforeAfter };

type MDXComponent = ComponentType<{ components?: Record<string, ComponentType<never>> }>;

/** Velite compiles MDX to a function body; this turns it back into a component. */
function getMDXComponent(code: string): MDXComponent {
  const fn = new Function(code);
  return fn({ ...runtime }).default;
}

export function MDXContent({ code }: { code: string }) {
  const Component = getMDXComponent(code);
  // eslint-disable-next-line react-hooks/static-components -- compiled once per server render
  return <Component components={components as Record<string, ComponentType<never>>} />;
}
