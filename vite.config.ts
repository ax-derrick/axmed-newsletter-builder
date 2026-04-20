import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Subpath for GitHub Pages — the site is served from /<repo-name>/
  base: process.env.GITHUB_PAGES === 'true' ? '/axmed-newsletter-builder/' : '/',
  build: {
    // Let Vite handle chunking — manual splits caused runtime TDZ errors
    // with circular deps in antd internals and juice's HTML parsers.
    // Lazy-loading via React.lazy() in Header.tsx gives us the real perf win.
    chunkSizeWarningLimit: 1500,
  },
})
