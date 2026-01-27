import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import babel from "vite-plugin-babel";
import svgr from "vite-plugin-svgr";
import tsconfigPaths from "vite-tsconfig-paths";
// import { visualizer } from 'vite-bundle-visualizer';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());

  const plugins = [
    react(),
    tailwindcss(),
    tsconfigPaths(),
    babel({
      babelConfig: {
        plugins: ["babel-plugin-react-compiler"],
      },
    }),
    svgr({
      svgrOptions: {
        // icon mode: width/height = 1em
        icon: true,
      },
    }),
  ];

  // Bundle analyzer (only in analyze mode)
  // if (mode === 'analyze') {
  //   plugins.push(
  //     visualizer({
  //       open: true,
  //       filename: 'dist/stats.html',
  //       gzipSize: true,
  //       brotliSize: true,
  //     }),
  //   );
  // }

  return {
    plugins,
    server: {
      host: true,
      port: 3000,
      proxy: {
        [env.VITE_API_URL]: {
          target: env.VITE_PROXY_TARGET,
          changeOrigin: true,
          rewrite: (path) => path.replace(new RegExp(`^${env.VITE_API_URL}`), ""),
        },
      },
    },
    build: {
      sourcemap: mode === "development",
      rollupOptions: {
        output: {
          manualChunks: (id: string) => {
            // Vendor chunks
            if (id.includes("node_modules")) {
              if (id.includes("react") || id.includes("react-dom")) {
                return "vendor-react";
              }
              if (id.includes("react-router")) {
                return "vendor-router";
              }
              if (id.includes("@radix-ui")) {
                return "vendor-ui";
              }
              if (id.includes("@tanstack")) {
                return "vendor-tanstack";
              }
              if (id.includes("axios")) {
                return "vendor-axios";
              }
              // Other node_modules
              return "vendor";
            }
          },
        },
      },
      chunkSizeWarningLimit: 1000,
      // Performance optimizations
      minify: "esbuild",
      cssMinify: true,
      target: "esnext",
    },
    // Performance optimizations
    optimizeDeps: {
      include: ["react", "react-dom", "react-router"],
    },
  };
});
