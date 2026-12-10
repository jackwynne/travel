import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import * as dotenv from 'dotenv';
import { nitro } from 'nitro/vite';

// Load .env.local (TanStack Start/Vite convention)
dotenv.config({ path: '.env.local', quiet: true });
// Also load .env as fallback
dotenv.config({ quiet: true });

export default defineConfig({
  server: {
    port: 3000,
  },
  worker: { format: 'es' },
  resolve: { tsconfigPaths: true },
  optimizeDeps: {
    exclude: ["@jsquash/avif", "@jsquash/jpeg", "@jsquash/png", "@jsquash/resize"]
  },
  plugins: [
    tanstackStart(),
    nitro(),
    viteReact(),
  ],
  nitro: {},
});
