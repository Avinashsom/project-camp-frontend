import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// In development every /api and /images request is proxied to the backend.
// The browser then sees ONE origin (localhost:5173), so there are no CORS
// problems and cookies work without extra backend configuration.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.VITE_PROXY_TARGET || "http://localhost:8000";

  const proxy = {
    target,
    changeOrigin: true,
    configure: (proxyServer) => {
      // Dev only: the backend marks cookies "Secure", which browsers refuse
      // over plain http. Strip the flag while proxying so login works locally.
      proxyServer.on("proxyRes", (proxyRes) => {
        const cookies = proxyRes.headers["set-cookie"];
        if (cookies) {
          proxyRes.headers["set-cookie"] = cookies.map((c) =>
            c.replace(/;\s*secure/i, ""),
          );
        }
      });
    },
  };

  return {
    plugins: [react()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: { port: 5173, proxy: { "/api": proxy, "/images": proxy } },
    preview: { port: 4173, proxy: { "/api": proxy, "/images": proxy } },
  };
});
