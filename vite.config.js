import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// VITE_HASH_ROUTER=1 builds the single-file preview (see scripts/build-preview.mjs)
const preview = !!process.env.VITE_HASH_ROUTER;
export default defineConfig({
  plugins: [react()],
  base: preview ? "./" : "/",
  build: { rollupOptions: { output: { inlineDynamicImports: preview } } },
});
