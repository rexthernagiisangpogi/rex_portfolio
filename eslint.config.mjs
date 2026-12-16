import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The 3D scene animates three.js materials and objects by mutating them every frame inside
    // useFrame. That is how React Three Fiber is meant to be used: these objects live outside
    // React's state, and re-rendering 60 times a second instead would be far too slow.
    files: ["components/experience/scene/**"],
    rules: { "react-hooks/immutability": "off" },
  },
  globalIgnores([
    ".next/**",
    ".velite/**",
    ".npm-cache/**",
    "out/**",
    "playground/**",
    "public/**",
    "next-env.d.ts",
  ]),
]);
