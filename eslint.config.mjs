import ts from 'typescript-eslint';
import js from '@eslint/js';

export default ts.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '**/.next/**', '**/.cache/**', '**/next-env.d.ts', '**/test-results/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  { files: ['**/*.{js,mjs}'], languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly', fetch: 'readonly', Buffer: 'readonly' } } },
  { files: ['tests/browser.mjs','tests/auth-browser.mjs'], languageOptions: { globals: { document: 'readonly', window: 'readonly', setTimeout: 'readonly' } } }
);
