import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4321";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL, serviceWorkers: "block", channel: process.env.PW_CHANNEL },
  webServer: {
    command: "npm run build && npx astro preview --host 127.0.0.1 --port 4321",
    url: baseURL + "/pt/",
    timeout: 180_000,
  },
});
