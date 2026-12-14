import { defineConfig } from 'astro/config';

// Set BASE_PATH=/10CTW-2027/ for GitHub Pages, or / for a custom domain.
export default defineConfig({
  output: 'static',
  base: process.env.BASE_PATH || '/',
  build: { assets: 'assets' },
});
