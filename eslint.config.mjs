// One ESLint config for the whole monorepo (flat config).
import js from '@eslint/js';
import expoConfig from 'eslint-config-expo/flat.js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default [
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.expo/**',
      'apps/mobile/ios/**',
      'apps/mobile/android/**',
      'bakeoff/**',
      'prd-source/**',
      '**/*.html',
    ],
  },

  // Mobile app: Expo's recommended rules
  ...expoConfig.map((c) => ({ ...c, files: ['apps/mobile/**/*.{js,jsx,ts,tsx}'] })),
  {
    // Metro/Babel configs are CommonJS and must use require()
    files: ['**/*.config.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },

  // Admin panel + shared package: TypeScript + React hooks
  ...[js.configs.recommended, ...tseslint.configs.recommended].map((c) => ({
    ...c,
    files: ['apps/admin/**/*.{ts,tsx}', 'packages/**/*.{ts,tsx}'],
  })),
  {
    files: ['apps/admin/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    languageOptions: { globals: globals.browser },
    rules: reactHooks.configs.recommended.rules,
  },
];
