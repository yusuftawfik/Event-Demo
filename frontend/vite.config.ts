import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Dev proxy: forward API + WebSocket traffic to the Spring Boot backend.
// Pages that are built: the player app (index.html), the public leaderboard (leaderboard.html)
// and the organizer's QR printing page (qr-codes.html).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        leaderboard: "leaderboard.html",
        qr: "qr-codes.html",
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
      "/ws": {
        target: "http://localhost:8080",
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
