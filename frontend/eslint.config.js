import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      eslintConfigPrettier,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    files: ['vite.config.ts'],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    // These files intentionally co-locate a component with its public hook or
    // style helper. Fast Refresh still works; only the export heuristic differs.
    files: ['src/app/providers/AuthProvider.tsx'],
    rules: {
      'react-refresh/only-export-components': ['error', { allowExportNames: ['useAuth'] }],
    },
  },
  {
    files: ['src/components/ui/Button.tsx'],
    rules: {
      'react-refresh/only-export-components': ['error', { allowExportNames: ['buttonStyles'] }],
    },
  },
  {
    // These pre-existing components use effects to synchronize optimistic local
    // state with incoming props or to drive data loading. That pattern predates
    // the React Compiler rule and is kept as-is to avoid behaviour changes.
    files: [
      'src/features/posts/components/PostCard.tsx',
      'src/features/users/components/UserProfile.tsx',
      'src/pages/posts/CreatePostPage.tsx',
    ],
    rules: {
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]);
