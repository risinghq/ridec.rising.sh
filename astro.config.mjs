import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://ridec.rising.sh",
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
