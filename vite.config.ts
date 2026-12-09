import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import type { Plugin } from "vite";

// Serves /__content/<path>.json in dev, mirroring the files scripts/prerender.mjs writes at build time.
const contentDataPlugin = (): Plugin => ({
  name: "content-data",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/__content", async (req, res, next) => {
      try {
        const pagePath = decodeURIComponent((req.url || "").split("?")[0].replace(/\.json$/, ""));
        const { buildPageDataIndex } = await server.ssrLoadModule("/src/marketing/content/pageData.js");
        const { default: chapters } = await server.ssrLoadModule("/src/marketing/content/chapters.json");
        const data = buildPageDataIndex(chapters).get(pagePath);
        res.statusCode = data ? 200 : 404;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(data ?? { error: "not found" }));
      } catch (err) {
        next(err);
      }
    });
  },
});

export default defineConfig(({ mode }) => ({
  base: "/",
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), contentDataPlugin(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "es2020",
    minify: "esbuild",
    cssCodeSplit: true,
  },
}));
