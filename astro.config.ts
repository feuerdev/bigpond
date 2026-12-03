import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://bigpond.feuer.dev",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [react(), sitemap()],
  image: {
    remotePatterns: [
      { protocol: "https", hostname: "inaturalist-open-data.s3.amazonaws.com" },
      { protocol: "https", hostname: "static.inaturalist.org" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
  vite: { plugins: [tailwindcss()] },
});
