import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";

/** Pages that only make sense to someone who came from another one. */
const UNLISTED = /\/(corregir|gracias)\/$/;

export default defineConfig({
  site: "https://ridec.rising.sh",
  integrations: [sitemap({ filter: (page) => !UNLISTED.test(page) })],
  // The cards take most of the build, and each one can use its own core.
  build: { concurrency: 8 },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Cabin",
      cssVariable: "--font-cabin",
      weights: ["400 700"],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
  ],
});
