import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// On GitHub Pages the site lives under /<repo-name>/. The deploy workflow passes the
// real path in BASE_PATH, so renaming the repository does not break the build.
const base = process.env.BASE_PATH || "/saudi-governorates-map/";

// https://vitejs.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // No "update available" UI exists, so apply new versions automatically.
      registerType: "autoUpdate",
      includeAssets: ["apple-touch-icon.png", "emblem.svg", "favicon-32.png"],
      manifest: {
        name: "تحدي محافظات السعودية",
        short_name: "محافظات السعودية",
        description: "تحدي محافظات المملكة العربية السعودية",
        lang: "ar",
        dir: "rtl",
        // Icon paths are relative to the manifest, so they work under any base path.
        icons: [
          { src: "android-launchericon-192-192.png", sizes: "192x192", type: "image/png" },
          { src: "android-launchericon-512-512.png", sizes: "512x512", type: "image/png" },
          { src: "maskable_icon.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
        theme_color: "#0f6b4f",
        background_color: "#f5f4f0",
        display: "standalone",
        scope: base,
        start_url: base,
        orientation: "any",
      },
    }),
  ],
});
