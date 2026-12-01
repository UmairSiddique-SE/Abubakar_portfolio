import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function localVercelApi(): Plugin {
  return {
    name: "local-vercel-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = new URL(req.url || "/", "http://localhost").pathname;
        const apiModule =
          pathname === "/api/tiktok"
            ? "/api/tiktok.ts"
            : pathname === "/api/tiktok-image"
              ? "/api/tiktok-image.ts"
              : null;

        if (!apiModule) {
          next();
          return;
        }

        try {
          const { default: handler } = await server.ssrLoadModule(apiModule);
          await handler(req, res);
        } catch (error) {
          console.error(`[local-api] ${pathname} failed`, error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.end(JSON.stringify({ ok: false, error: "Local API request failed" }));
          } else {
            res.end();
          }
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localVercelApi(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    allowedHosts: [".e2b.app"],
  },
});
