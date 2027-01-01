import { bindings, defineConfig, triggers } from "cf/config";

const DOMAIN = "editor.ridec.rising.sh";

export default defineConfig({
  worker: {
    name: "ridec-editor",
    compatibilityDate: "2026-02-24",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/worker.ts",
    domains: [DOMAIN],
    workersDev: false,
    previewUrls: false,
    // Beside the database, in the eastern United States: one page asks it many questions in turn.
    placement: { mode: "targeted", region: "aws:us-east-1" },
    // The links that sign people in carry their key in the query string.
    observability: { enabled: true, redactQueryString: true, issues: { enabled: true } },
    triggers: [triggers.scheduled({ schedule: "* * * * *" })],
    env: {
      // Passkeys only work on this address: changing it locks out every account.
      EMDASH_SITE_URL: bindings.text(`https://${DOMAIN}`),
      DB: bindings.d1({ name: "ridec-editor", id: "f31f90fb-48a3-4cde-91dc-5cb5cabe655e" }),
      MEDIA: bindings.r2({ name: "ridec-editor-media" }),
    },
  },
});
