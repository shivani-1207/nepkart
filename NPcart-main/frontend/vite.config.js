import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173
  },
  build: {
    minify: "esbuild",
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          utils: ["lucide-react"]
        }
      }
    },
    sourcemap: false,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 500
  },
  css: {
    minify: true
  },
  assetsInclude: ["**/*.woff", "**/*.woff2", "**/*.eot", "**/*.ttf", "**/*.otf"]
});
