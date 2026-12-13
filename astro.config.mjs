import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  site: "https://melky.tech",
  integrations: [react(), mdx()],
  vite: { plugins: [tailwind()] },
  i18n: {
    locales: ["pt", "en"],
    defaultLocale: "pt",
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});
