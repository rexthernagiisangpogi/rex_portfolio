// Builds ArnisAssess for the web from the app's own source, into public/apps/arnisassess.
//   ARNIS_SRC=~/ArnisAssess node build.mjs
import { build } from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(process.env.ARNIS_SRC ?? join(homedir(), "ArnisAssess"));
const apps = resolve(here, "../../public/apps");
const out = join(apps, "arnisassess");
const copy = join(here, ".app");

// A copy, so imports resolve to the packages here and not to the phone app's own.
rmSync(copy, { recursive: true, force: true });
for (const item of ["App.tsx", "package.json", "src", "assets"]) cpSync(join(source, item), join(copy, item), { recursive: true });

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const shim = (name) => join(here, "shims", name);

const result = await build({
  entryPoints: [join(here, "index.tsx")],
  outfile: join(out, "app.js"),
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2022",
  jsx: "automatic",
  platform: "browser",
  mainFields: ["browser", "module", "main"],
  resolveExtensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".jsx", ".js", ".json"],
  loader: { ".png": "file", ".jpg": "file", ".js": "jsx" },
  assetNames: "assets/[name]-[hash]",
  publicPath: ".",
  define: { "process.env.NODE_ENV": '"production"', __DEV__: "false", global: "globalThis" },
  alias: {
    "@app": copy,
    "react-native": shim("react-native.ts"),
    "@react-native-firebase/app": shim("app.ts"),
    "@react-native-firebase/auth": shim("auth.ts"),
    "@react-native-firebase/firestore": shim("firestore.ts"),
    "@react-native-firebase/storage": shim("storage.ts"),
    "@react-native-community/netinfo": shim("netinfo.ts"),
    "react-native-image-picker": shim("image-picker.ts"),
    "react-native-mediapipe-posedetection": shim("pose.ts"),
  },
  logLevel: "warning",
  metafile: true,
});

cpSync(join(here, "index.html"), join(out, "index.html"));
cpSync(join(here, "sample.jpg"), join(out, "sample.jpg"));
cpSync(join(source, "assets/models/pose_landmarker_lite.task"), join(out, "pose_landmarker_lite.task"));
const shared = join(apps, "shared/mediapipe");
mkdirSync(shared, { recursive: true });
for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"])
  cpSync(join(here, "node_modules/@mediapipe/tasks-vision/wasm", f), join(shared, f));
for (const [f, o] of Object.entries(result.metafile.outputs)) console.log(f, Math.round(o.bytes / 1024), "KB");
