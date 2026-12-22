import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "lea",
    compatibilityDate: "2026-12-22",
    workersDev: true,
    previewUrls: true,
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
