import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import babel from "vite-plugin-babel";
import svgr from "vite-plugin-svgr";
import tsconfigPaths from "vite-tsconfig-paths";
// import { visualizer } from 'vite-bundle-visualizer';

const NODE_MODULES_SEGMENT = "/node_modules/";

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPackageName = (id: string): string | null => {
  const nodeModulesIndex = id.lastIndexOf(NODE_MODULES_SEGMENT);
  if (nodeModulesIndex === -1) return null;

  const packagePath = id.slice(nodeModulesIndex + NODE_MODULES_SEGMENT.length);
  const packageParts = packagePath.split("/");
  if (packageParts.length === 0 || !packageParts[0]) return null;

  if (packageParts[0].startsWith("@") && packageParts[1]) {
    return `${packageParts[0]}/${packageParts[1]}`;
  }
  return packageParts[0];
};

const getVendorChunkName = (packageName: string): string => {
  if (packageName === "react" || packageName === "react-dom" || packageName === "scheduler") {
    return "vendor-react";
  }

  if (packageName === "react-router" || packageName === "@remix-run/router") {
    return "vendor-router";
  }

  if (
    packageName.startsWith("@radix-ui/") ||
    packageName === "cmdk" ||
    packageName === "vaul" ||
    packageName === "embla-carousel-react"
  ) {
    return "vendor-ui";
  }

  if (packageName.startsWith("@tanstack/") || packageName === "nuqs") {
    return "vendor-data";
  }

  if (packageName === "highcharts") {
    return "vendor-charts-core";
  }

  if (packageName === "highcharts-react-official" || packageName === "@highcharts/react") {
    return "vendor-charts-react";
  }

  if (packageName === "@lottiefiles/dotlottie-react" || packageName === "motion") {
    return "vendor-motion";
  }

  if (
    packageName === "i18next" ||
    packageName === "react-i18next" ||
    packageName === "i18next-browser-languagedetector" ||
    packageName === "i18next-http-backend"
  ) {
    return "vendor-i18n";
  }

  if (packageName === "date-fns" || packageName === "react-day-picker") {
    return "vendor-date";
  }

  if (
    packageName === "react-hook-form" ||
    packageName === "@hookform/resolvers" ||
    packageName === "zod"
  ) {
    return "vendor-form";
  }

  if (packageName === "axios") {
    return "vendor-network";
  }

  if (packageName === "zustand" || packageName === "immer" || packageName === "lodash-es") {
    return "vendor-state";
  }

  return "vendor-misc";
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const isAnalyzeMode = mode === "analyze";
  const shouldLogVendorMisc = isAnalyzeMode || env.VITE_LOG_VENDOR_MISC === "true";
  const vendorMiscPackages = new Set<string>();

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
  // if (isAnalyzeMode) {
  //   plugins.push(
  //     visualizer({
  //       open: true,
  //       filename: 'dist/stats.html',
  //       gzipSize: true,
  //       brotliSize: true,
  //     }),
  //   );
  // }

  if (shouldLogVendorMisc) {
    plugins.push({
      name: "vendor-misc-monitor",
      apply: "build",
      buildStart() {
        vendorMiscPackages.clear();
      },
      buildEnd() {
        if (vendorMiscPackages.size === 0) return;
        const packageList = [...vendorMiscPackages].sort().join(", ");
        this.warn(
          `[manualChunks] Packages in vendor-misc (${vendorMiscPackages.size}): ${packageList}`,
        );
      },
    });
  }

  return {
    plugins,
    server: {
      host: true,
      port: 3000,
      proxy: {
        [env.VITE_API_URL]: {
          target: env.VITE_PROXY_TARGET,
          changeOrigin: true,
          rewrite: (path) => path.replace(new RegExp(`^${escapeRegExp(env.VITE_API_URL)}`), ""),
        },
      },
    },
    build: {
      sourcemap: mode === "development" ? true : "hidden",
      rollupOptions: {
        output: {
          manualChunks: (id: string) => {
            if (!id.includes(NODE_MODULES_SEGMENT)) return;
            const packageName = getPackageName(id);
            if (!packageName) return "vendor-misc";
            const chunkName = getVendorChunkName(packageName);
            if (shouldLogVendorMisc && chunkName === "vendor-misc") {
              vendorMiscPackages.add(packageName);
            }
            return chunkName;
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
      include: [
        "react",
        "react-dom",
        "react-router",
        "axios",
        "zustand",
        "date-fns",
        "react-hook-form",
      ],
    },
  };
});
