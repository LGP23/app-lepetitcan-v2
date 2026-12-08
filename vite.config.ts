import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      // Widget de reserva embebible como entrada independiente del panel
      input: { index: "index.html", reserva: "reserva.html" },
      output: {
        manualChunks: {
          three: ["three"],
          gsap: ["gsap"],
          react: ["react", "react-dom"],
        },
      },
    },
  },
});
