import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "/user/",
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Dev only: the demo gateway (login) is served on the same origin so the
    // `astroconnect.demo.session` it writes in localStorage is visible here.
    // Proxied from the gateway's built output (npm run build && npm run preview
    // -- --port 5176) because its dev server serves modules from /src, which
    // would clash with this app's own /src paths.
    proxy: {
      "/login": "http://localhost:5176",
      "/assets": "http://localhost:5176",
    },
  },
});
