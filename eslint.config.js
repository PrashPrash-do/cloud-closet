import js from '@eslint/js';
import globals from 'globals';
import html from 'eslint-plugin-html';

export default [
  { ignores: ['vendor/**', 'dist/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,html}'],
    plugins: { html },
    languageOptions: { globals: { ...globals.browser, ...globals.serviceworker, Auth: 'readonly', Motion: 'readonly', Tesseract: 'readonly', fitMid: 'readonly', items: 'readonly', pieceOrder: 'readonly', byId: 'readonly', imgOf: 'readonly', closetMode: 'readonly', queue: 'writable', openPiece: 'readonly', renderCloset: 'readonly' } },
    rules: { 'no-empty': 'off', 'no-unused-vars': 'warn', 'no-useless-escape': 'warn', 'no-control-regex': 'off' },
  },
];
