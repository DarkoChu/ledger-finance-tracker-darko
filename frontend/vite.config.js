import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development and preview, /api is forwarded to the Spring Boot backend.
const target = process.env.VITE_BACKEND_URL || "http://localhost:8080";
const proxy = { "/api": { target, changeOrigin: true } };

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy }
});
