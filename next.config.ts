import type { NextConfig } from "next";

// Rebuild the MDX content whenever a file in /content changes during `next dev`.
// `npm run build` runs `velite build` itself before `next build`.
if (process.argv.includes("dev") && !process.env.VELITE_STARTED) {
  process.env.VELITE_STARTED = "1";
  import("velite").then((velite) => velite.build({ watch: true, clean: false }));
}

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // The site used to have separate pages for these; old links now land on the home section.
  async redirects() {
    return [
      { source: "/work", destination: "/#work", permanent: true },
      { source: "/work/:slug", destination: "/projects/:slug", permanent: true },
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/now", destination: "/#about", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
    ];
  },
};

export default nextConfig;
