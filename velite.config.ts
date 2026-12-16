import rehypeSlug from "rehype-slug";
import { defineCollection, defineConfig, s } from "velite";

import { PROJECT_TYPES } from "./lib/project-types";

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

/**
 * Wraps each `## Heading` and everything up to the next one in a <section>, so a case study
 * can lay out its section titles in a left column beside the text (see `.case-study` in
 * globals.css). Content before the first heading is left as it is.
 */
function rehypeSections() {
  return (tree: HastNode) => {
    const out: HastNode[] = [];
    let current: HastNode | null = null;
    for (const node of tree.children ?? []) {
      if (node.type === "element" && node.tagName === "h2") {
        current = {
          type: "element",
          tagName: "section",
          properties: {
            className: ["cs-section"],
            ariaLabelledBy: node.properties?.id as string | undefined,
          },
          children: [node],
        };
        out.push(current);
      } else if (current) {
        current.children!.push(node);
      } else {
        out.push(node);
      }
    }
    tree.children = out;
  };
}

const projects = defineCollection({
  name: "Project",
  pattern: "work/*.mdx",
  schema: s
    .object({
      title: s.string().max(80),
      /** A few words under the title, e.g. "Ferry trip planner". Shown on project cards. */
      tagline: s.string().max(60),
      summary: s.string().max(320),
      type: s.enum(PROJECT_TYPES),
      date: s.isodate(),
      role: s.string(),
      team: s.string().optional(),
      duration: s.string().optional(),
      /** e.g. "Shipped", "In pilot", "In progress". */
      status: s.string().optional(),
      /** Short chips under the summary on the project page. */
      tags: s.array(s.string()).default([]),
      tools: s.array(s.string()).default([]),
      cover: s.string(),
      coverAlt: s.string(),
      coverCaption: s.string().optional(),
      /** A phone screen recording of the app: shown on the project page and the 3D screens. */
      demo: s
        .object({
          src: s.string(),
          poster: s.string(),
          alt: s.string(),
          caption: s.string().optional(),
        })
        .optional(),
      /** The app itself, running in the phone (see PhoneDemo and /playground). Needs `demo`. */
      app: s
        .object({
          src: s.string(),
          bar: s.string(),
          barText: s.enum(["light", "dark"]),
          starts: s.array(s.object({ label: s.string(), query: s.string().optional() })).min(1),
          note: s.string().optional(),
        })
        .optional(),
      outcome: s.string().optional(),
      /**
       * Two or three bullet points for the resume: what you built, then why it matters
       * ("…, so passengers can …"). The resume falls back to the summary without them.
       */
      resume: s.array(s.string()).default([]),
      links: s
        .object({ live: s.string().url().optional(), repo: s.string().url().optional() })
        .default({}),
      featured: s.boolean().default(false),
      draft: s.boolean().default(false),
      path: s.path(),
      metadata: s.metadata(),
      toc: s.toc({ maxDepth: 2 }),
      body: s.mdx(),
    })
    .transform((data) => ({
      ...data,
      slug: data.path.split("/").pop() as string,
      year: new Date(data.date).getFullYear(),
    })),
});

export default defineConfig({
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  collections: { projects },
  mdx: {
    rehypePlugins: [rehypeSlug, rehypeSections],
  },
});
