/**
 * The site's public address, without a trailing slash. Used for the sitemap, robots.txt and
 * share links. NEXT_PUBLIC_SITE_URL wins if it's a real address; on Vercel the project's
 * production domain is used; on your computer it's localhost.
 */
function resolveSiteUrl() {
  const set = process.env.NEXT_PUBLIC_SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  // A localhost value copied from .env.example must not end up in the live sitemap.
  const url = set && !set.includes("localhost") ? set : vercel ? `https://${vercel}` : set;
  return (url || "http://localhost:3000").replace(/\/+$/, "");
}

export const siteUrl = resolveSiteUrl();
