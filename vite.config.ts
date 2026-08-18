import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // Proxy dev "/api" → backend KMH (samakan dengan Frontend-Git). Override
  // dengan VITE_API_PROXY_TARGET, mis. http://localhost:8010 saat backend lokal.
  const proxyTarget = env.VITE_API_PROXY_TARGET || "https://kmh.leviathanbolu.my.id";

  return {
    plugins: [react()],
    // Saat museum dideploy di subpath (mis. kmh.example.com/hall-of-fame/),
    // set VITE_BASE_PATH=/hall-of-fame/ agar path aset benar.
    base: env.VITE_BASE_PATH || "/",
    server: {
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          secure: true,
        },
      },
    },
    build: {
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          manualChunks: {
            three: ["three"],
            r3f: ["@react-three/fiber", "@react-three/drei", "@react-three/postprocessing"],
          },
        },
      },
    },
  };
});
