import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { pages } from "./src/lib/i18n.ts";

export default defineConfig({
  site: "https://bigpond.feuer.dev",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [
    react(),
    sitemap({ filter: (page) => !Object.values(pages.map).some((path) => page.endsWith(path)) }),
  ],
  vite: { plugins: [tailwindcss()] },
});
