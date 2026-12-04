import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function getPackageVersion(): string {
  try {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')) as {
      version?: string;
    };
    return pkg.version || '1.0.0';
  } catch {
    return '1.0.0';
  }
}

function getBuildSha(): string {
  const fromEnv =
    process.env.VITE_BUILD_SHA ||
    process.env.GITHUB_SHA ||
    process.env.VERCEL_GIT_COMMIT_SHA;
  if (fromEnv && fromEnv.trim()) {
    return fromEnv.trim().slice(0, 7);
  }
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'local';
  }
}

function emitBuildMetadataPlugin(meta: {
  name: string;
  version: string;
  buildSha: string;
  buildTime: string;
}): Plugin {
  return {
    name: 'threat-zone-build-metadata',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify(meta, null, 2),
      });
      this.emitFile({
        type: 'asset',
        fileName: 'healthz.json',
        source: JSON.stringify(
          {
            status: 'ok',
            service: meta.name,
            version: meta.version,
            buildSha: meta.buildSha,
          },
          null,
          2
        ),
      });
    },
  };
}

const appVersion = process.env.VITE_APP_VERSION?.trim() || getPackageVersion();
const buildSha = getBuildSha();
const buildTime = new Date().toISOString();

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    emitBuildMetadataPlugin({
      name: 'threat-zone',
      version: appVersion,
      buildSha,
      buildTime,
    }),
  ],
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
    __BUILD_SHA__: JSON.stringify(buildSha),
    __BUILD_TIME__: JSON.stringify(buildTime),
  },
  resolve: {
    alias: {
      // react-is is included in React 19 but recharts still imports it by name.
      // Alias it to the copy bundled with react-dom.
      'react-is': 'react-dom',
    },
  },
  optimizeDeps: {
    // MapLibre GL bundles its own web worker internally — excluding it from
    // Vite's pre-bundler prevents the "maplibre-gl-worker.mjs does not exist" error.
    exclude: ['maplibre-gl'],
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/maplibre-gl') || id.includes('node_modules/react-map-gl')) {
            return 'vendor-maplibre';
          }
          if (id.includes('node_modules/@deck.gl') || id.includes('node_modules/deck.gl') || id.includes('node_modules/@luma.gl') || id.includes('node_modules/@loaders.gl')) {
            return 'vendor-deckgl';
          }
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) {
            return 'vendor-charts';
          }
          if (id.includes('node_modules/gsap')) {
            return 'vendor-gsap';
          }
          if (id.includes('node_modules/leaflet')) {
            return 'vendor-leaflet';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
        },
      },
      // Suppress large-chunk warning for the bundled vendor code
      onwarn(warning, warn) {
        if (warning.code === 'CIRCULAR_DEPENDENCY') return;
        warn(warning);
      },
    },
    chunkSizeWarningLimit: 1800,
  },
});
