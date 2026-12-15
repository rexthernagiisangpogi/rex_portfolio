// Saves the resume page as public/resume.pdf with Chrome's own print engine, so the PDF on
// the "Download PDF" button always matches /resume.
//
//   1. Start the site: `npm run dev` (or `npm run build && npm start`).
//   2. In another terminal: `npm run resume:pdf`
//
// RESUME_URL changes the page (default http://localhost:3000/resume); CHROME_PATH points at
// Chrome or Chromium if it isn't in the usual place.
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";

const url = process.env.RESUME_URL ?? "http://localhost:3000/resume";
const out = resolve("public/resume.pdf");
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

const before = existsSync(out) ? statSync(out).mtimeMs : 0;
const result = spawnSync(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    "--virtual-time-budget=8000",
    `--print-to-pdf=${out}`,
    url,
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);

if (result.status !== 0 || !existsSync(out) || statSync(out).mtimeMs === before) {
  console.error(`Couldn't print ${url}. Is the site running?`);
  console.error(result.stderr?.toString().trim());
  process.exit(1);
}
console.log(`Saved ${url} to public/resume.pdf`);
