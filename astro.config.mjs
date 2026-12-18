import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  site: "https://melky.tech",
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => page !== "https://melky.tech/",
      i18n: {
        defaultLocale: "pt",
        locales: {
          pt: "pt-BR",
          en: "en",
        },
      },
    }),
  ],
  vite: { plugins: [tailwind()] },
  i18n: {
    locales: ["pt", "en"],
    defaultLocale: "pt",
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});
