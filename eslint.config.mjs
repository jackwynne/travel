import { defineConfig, globalIgnores } from 'eslint/config';
import { tanstackConfig } from '@tanstack/eslint-config';
import convexPlugin from '@convex-dev/eslint-plugin';
import reactHooks from 'eslint-plugin-react-hooks';

export default defineConfig([
  ...tanstackConfig,
  ...convexPlugin.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/rules-of-hooks': 'error',
    },
  },
  globalIgnores([
    '.output',
    '.tanstack',
    '.vercel',
    'dist',
    'dist-ssr',
    'old',
    'convex/_generated',
    'src/routeTree.gen.ts',
  ]),
]);
