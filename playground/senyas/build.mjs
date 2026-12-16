// Builds the web version of Senyas into public/apps/senyas. Its text, colours, icons, sign
// clips and models are read from the Android project, so they stay the same as in the app.
//   SENYAS_SRC=~/senyas node build.mjs
import { build } from "esbuild";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const main = join(resolve(process.env.SENYAS_SRC ?? join(homedir(), "senyas")), "mobile/app/src/main");
const [res, assets, java] = [join(main, "res"), join(main, "assets"), join(main, "java/ph/edu/bipsu/senyas")];
const apps = resolve(here, "../../public/apps");
const out = join(apps, "senyas");
const read = (...p) => readFileSync(join(...p), "utf8");

// ---- Text, in the app's four languages ----
const decode = (s) =>
  s
    .replace(/\\(['"])/g, "$1")
    .replace(/\\n/g, "\n")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
function strings(folder) {
  const map = {};
  for (const file of ["strings.xml", "learn_signs.xml"]) {
    const xml = read(res, folder, file);
    for (const [, name, value] of xml.matchAll(/<string name="(\w+)"[^>]*>([\s\S]*?)<\/string>/g))
      map[name] = decode(value);
    for (const [, name, body] of xml.matchAll(/<plurals name="(\w+)">([\s\S]*?)<\/plurals>/g))
      for (const [, quantity, value] of body.matchAll(/<item quantity="(\w+)">([\s\S]*?)<\/item>/g))
        map[`${name}.${quantity}`] = decode(value);
  }
  return map;
}
const text = {
  en: strings("values"),
  fil: strings("values-b+fil"),
  ceb: strings("values-b+ceb"),
  war: strings("values-b+war"),
};

// ---- Colours, light and dark (Android writes #AARRGGBB; the web, #RRGGBBAA) ----
const colors = (folder) =>
  Object.fromEntries(
    [...read(res, folder, "colors.xml").matchAll(/<color name="(\w+)">#(\w+)<\/color>/g)].map(
      ([, name, hex]) => [name, `#${hex.length === 8 ? hex.slice(2) + hex.slice(0, 2) : hex}`],
    ),
  );
const css = (c) => Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(";");
const theme = `:root{${css(colors("values"))}}:root[data-dark]{${css(colors("values-night"))}}`;

// ---- Icons: Android vector drawables as SVG ----
const icons = {};
for (const file of readdirSync(join(res, "drawable")).filter((f) => /^ic_.*\.xml$/.test(f))) {
  const xml = read(res, "drawable", file);
  const attr = (s, name) => s.match(new RegExp(`android:${name}="([^"]*)"`))?.[1];
  if (!xml.includes("<vector")) continue;
  const paths = [...xml.matchAll(/<path([\s\S]*?)\/>/g)].map(([, p]) => {
    const fill = attr(p, "fillColor");
    const stroke = attr(p, "strokeColor");
    return (
      `<path d="${attr(p, "pathData")}" fill="${fill && !/transparent|#00/.test(fill) ? "currentColor" : "none"}"` +
      (attr(p, "fillType") === "evenOdd" ? ' fill-rule="evenodd"' : "") +
      (stroke
        ? ` stroke="currentColor" stroke-width="${attr(p, "strokeWidth")}" stroke-linecap="${attr(p, "strokeLineCap") ?? "butt"}" stroke-linejoin="${attr(p, "strokeLineJoin") ?? "miter"}"`
        : "") +
      "/>"
    );
  });
  icons[file.slice(3, -4)] =
    `<svg viewBox="0 0 ${attr(xml, "viewportWidth")} ${attr(xml, "viewportHeight")}" aria-hidden="true">${paths.join("")}</svg>`;
}

// ---- The spoken-word dictionary from SignMapper.kt ----
const dictionary = Object.fromEntries(
  [...read(java, "language/SignMapper.kt").matchAll(/"([a-z]+)" to "([A-Z]+)"/g)].map(([, a, b]) => [a, b]),
);
const words = [...read(java, "ui/vocabulary/LearnCatalog.kt").matchAll(/"(\w+)" to R\.string\.sign_word/g)].map((m) => m[1]);

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "letters"), { recursive: true });
await build({
  entryPoints: [join(here, "src/app.ts")],
  outfile: join(out, "app.js"),
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2022",
  define: {
    TEXT: JSON.stringify(text),
    THEME: JSON.stringify(theme),
    ICONS: JSON.stringify(icons),
    DICTIONARY: JSON.stringify(dictionary),
    WORDS: JSON.stringify(words),
  },
  logLevel: "warning",
});

// ---- Pictures, clips and models ----
for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ")
  await sharp(join(assets, `asl_letters_transparent/${letter}.png`)).resize(560).webp({ quality: 84 }).toFile(join(out, `letters/${letter}.webp`));
cpSync(join(assets, "letter v"), join(out, "letters"), { recursive: true });
for (const dir of ["learn_words", "learn_numbers"]) cpSync(join(assets, dir), join(out, dir), { recursive: true });
for (const f of ["senyas_logo.jpg", "splash_ear.png", "splash_wave.png"]) cpSync(join(res, "drawable-nodpi", f), join(out, f));
for (const f of ["word_classifier.txt", "hand_landmarker.task"]) cpSync(join(assets, f), join(out, f));
cpSync(join(here, "index.html"), join(out, "index.html"));
const shared = join(apps, "shared/mediapipe");
mkdirSync(shared, { recursive: true });
cpSync(join(assets, "pose_landmarker_lite.task"), join(shared, "pose_landmarker_lite.task"));
for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"])
  cpSync(join(here, "node_modules/@mediapipe/tasks-vision/wasm", f), join(shared, f));
console.log("senyas:", Object.keys(text.en).length, "strings,", Object.keys(icons).length, "icons,", words.length, "words");
