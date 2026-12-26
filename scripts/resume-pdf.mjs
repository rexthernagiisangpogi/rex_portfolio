// Saves the resume and CV pages as public/resume.pdf and public/cv.pdf with Chrome's own print
// engine, so the PDFs on the "Download PDF" buttons always match /resume and /cv.
//
//   1. Start the site: `npm run dev` (or `npm run build && npm start`).
//   2. In another terminal: `npm run resume:pdf`
//
// SITE_URL changes where the site runs (default http://localhost:3000); CHROME_PATH points at
// Chrome or Chromium if it isn't in the usual place.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const site = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => p && existsSync(p));

if (!chrome) {
  console.error("Chrome wasn't found. Set CHROME_PATH to your Chrome or Chromium executable.");
  process.exit(1);
}

for (const page of ["resume", "cv"]) print(`${site}/${page}`, resolve(`public/${page}.pdf`));

// Headless Chrome now and then stalls on a page, so each try gets a time limit and a fresh,
// empty profile (never your own), and a stalled page is tried again.
function print(url, out) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const before = existsSync(out) ? statSync(out).mtimeMs : 0;
    const profile = mkdtempSync(join(tmpdir(), "resume-pdf-"));
    const result = spawnSync(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        `--user-data-dir=${profile}`,
        "--no-pdf-header-footer",
        "--virtual-time-budget=8000",
        `--print-to-pdf=${out}`,
        url,
      ],
      { stdio: ["ignore", "ignore", "pipe"], timeout: 60_000 },
    );
    // Chrome's helpers can still be closing; a leftover temp folder is harmless.
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {}

    if (result.status === 0 && existsSync(out) && statSync(out).mtimeMs !== before) {
      console.log(`Saved ${url} to public/${basename(out)}`);
      return;
    }
    if (result.error?.code !== "ETIMEDOUT" || attempt === 3) {
      console.error(`Couldn't print ${url}. Is the site running?`);
      console.error(result.error?.message ?? result.stderr?.toString().trim());
      process.exit(1);
    }
    console.log(`Chrome stalled on ${url}; trying again.`);
  }
}
