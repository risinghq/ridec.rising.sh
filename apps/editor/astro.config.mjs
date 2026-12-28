import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

export default defineConfig({
  output: "server",
  adapter: cloudflare(),
  devToolbar: { enabled: false },
  integrations: [
    react(),
    emdash({
      database: d1({ binding: "DB", session: "auto", coalesce: true }),
      storage: r2({ binding: "MEDIA" }),
      admin: {
        siteName: "RIdeC",
        footerLabel: "Editor de RIdeC",
        locales: ["es-419"],
        hiddenNavItems: ["comments", "redirects", "widgets"],
      },
    }),
  ],
});
