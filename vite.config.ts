import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Path relatif agar aset termuat benar di subpath GitHub Pages (/Spectrum-IDR/).
  base: './',
  plugins: [react()],
});
