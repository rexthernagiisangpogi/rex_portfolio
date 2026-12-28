// Saves the resume page as PDFs for each common paper size, with Chrome's own print engine, so
// the downloads always match /resume:
//
//   public/resume.pdf        short bond, 8.5 × 11 in (letter)
//   public/resume-long.pdf   long bond, 8.5 × 13 in
//   public/resume-a4.pdf     A4, 210 × 297 mm
//
// The page's print styles size the text to fill each paper (styles/globals.css, @media print).
// public/cv.pdf is your own CV file, so it isn't printed here.
//
//   1. Start the site: `npm run dev` (or `npm run build && npm start`).
//   2. In another terminal: `npm run resume:pdf`
//
// SITE_URL changes where the site runs (default http://localhost:3000); CHROME_PATH points at
// Chrome or Chromium if it isn't in the usual place.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const site = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const papers = [
  { file: "resume.pdf", name: "short bond", width: 8.5, height: 11 },
  { file: "resume-long.pdf", name: "long bond", width: 8.5, height: 13 },
  { file: "resume-a4.pdf", name: "A4", width: 8.27, height: 11.69 },
];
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// A fresh, empty profile (never your own), removed afterwards.
const profile = mkdtempSync(join(tmpdir(), "resume-pdf-"));
const port = 9300 + Math.floor(Math.random() * 500);
const browser = spawn(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    `--user-data-dir=${profile}`,
    `--remote-debugging-port=${port}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);

try {
  // Chrome's DevTools connection, which can print at any paper size.
  let targets;
  for (let i = 0; i < 100 && !targets; i++) {
    targets = await fetch(`http://127.0.0.1:${port}/json`)
      .then((r) => r.json())
      .catch(() => sleep(200));
  }
  if (!targets) throw new Error("Chrome didn't start.");
  const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)));
  let id = 0;
  const waiting = new Map();
  const events = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) waiting.get(m.id)?.(m);
    else events.get(m.method)?.();
  };
  const send = (method, params = {}) =>
    new Promise((r, j) => {
      const n = ++id;
      waiting.set(n, (m) => (m.error ? j(new Error(m.error.message)) : r(m.result)));
      ws.send(JSON.stringify({ id: n, method, params }));
    });

  await send("Page.enable");
  const loaded = new Promise((r) => events.set("Page.loadEventFired", r));
  const url = `${site}/resume`;
  await send("Page.navigate", { url });
  await Promise.race([loaded, sleep(15_000)]);
  await sleep(1500); // fonts and the photo

  for (const paper of papers) {
    const { data } = await send("Page.printToPDF", {
      paperWidth: paper.width,
      paperHeight: paper.height,
      printBackground: true,
      preferCSSPageSize: false,
      displayHeaderFooter: false,
      // Same as @page in globals.css.
      marginTop: 0.55,
      marginBottom: 0.55,
      marginLeft: 0.6,
      marginRight: 0.6,
    });
    writeFileSync(resolve("public", paper.file), Buffer.from(data, "base64"));
    console.log(`Saved ${url} on ${paper.name} paper to public/${paper.file}`);
  }
  ws.close();
} catch (error) {
  console.error(`Couldn't print the resume. Is the site running at ${site}?`);
  console.error(error.message);
  process.exitCode = 1;
} finally {
  browser.kill();
  await sleep(500);
  // Chrome's helpers can still be closing; a leftover temp folder is harmless.
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {}
}
