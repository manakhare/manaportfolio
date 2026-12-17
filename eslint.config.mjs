import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // React Three Fiber code drives three.js objects imperatively: materials,
    // textures and cameras are mutated in effects and every frame by design,
    // which the React Compiler's immutability rule can't model.
    files: ["components/beach/**", "components/book/Book3D.tsx", "components/book/Scene.tsx"],
    rules: { "react-hooks/immutability": "off" },
  },
  // art/ holds offline Node scripts for preparing assets, not app code.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "art/**"]),
]);
