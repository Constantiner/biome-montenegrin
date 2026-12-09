/// <reference types="vitest/config" />
import { createHash } from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Adds a strict Content Security Policy to the production HTML only.
 * The dev server injects inline scripts for hot reload, which the policy would block.
 * The hash of the inline theme script is computed here, so editing it cannot
 * silently break the policy.
 */
function contentSecurityPolicy(): Plugin {
  return {
    name: 'biomi-csp',
    apply: 'build',
    transformIndexHtml(html) {
      const match = /<script id="theme-init">([\s\S]*?)<\/script>/.exec(html);
      if (!match?.[1]) throw new Error('index.html: nedostaje <script id="theme-init">');
      const hash = createHash('sha256').update(match[1]).digest('base64');
      const policy = [
        "default-src 'self'",
        "img-src 'self' data:",
        "style-src 'self'",
        `script-src 'self' 'sha256-${hash}'`,
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ].join('; ');
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
      );
    },
  };
}

// A relative base path lets the same build run from a file inside Electron
// and from any sub-path of a web server.
export default defineConfig({
  base: './',
  plugins: [react(), contentSecurityPolicy()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
});
