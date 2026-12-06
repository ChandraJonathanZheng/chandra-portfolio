import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const api = env.VITE_API_PROXY_TARGET || "http://127.0.0.1:8080";
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
    server: {
      host: "0.0.0.0",
      port: 5173,
      // the UI imports ../content/portfolio.json, which sits outside this folder
      fs: { allow: [path.resolve(__dirname, "..")] },
      proxy: { "/api": { target: api }, "/health": { target: api } } },
    build: { target: "es2022" },
  };
});
