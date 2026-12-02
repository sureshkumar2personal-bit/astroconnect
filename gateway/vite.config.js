import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev only: the gateway is the single front door (http://localhost:5170) and
// forwards each app's base path to its own dev server, so the demo session in
// localStorage is shared across all apps on one origin (same as on Vercel).
const app = (port) => ({ target: `http://localhost:${port}`, ws: true });

export default defineConfig({
  plugins: [react()],
  base: "/",
  server: {
    port: 5170,
    strictPort: true,
    open: "/login",
    proxy: {
      "/user": app(5173),
      "/astrologer": app(5174),
      "/admin": app(5175),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
