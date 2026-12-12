import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      includeAssets: ["habit-garden.svg"],
      manifest: {
        name: "Habit Tracker",
        short_name: "Habits",
        description: "A gentle space to grow your daily habits, one small step at a time.",
        theme_color: "#fff4f6",
        background_color: "#fff4f6",
        display: "standalone",
        orientation: "portrait",
        icons: [
          {
            src: "/habit-garden-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/habit-garden-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest}"],
      },
    }),
  ],
});
