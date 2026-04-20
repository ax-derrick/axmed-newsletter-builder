import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Subpath for GitHub Pages — the site is served from /<repo-name>/
  base: process.env.GITHUB_PAGES === 'true' ? '/axmed-newsletter-builder/' : '/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return;

          // Keep juice + its parsing deps separate — only pulled by ExportModal (lazy)
          if (
            id.includes('/juice/') ||
            id.includes('/cheerio/') ||
            id.includes('/parse5/') ||
            id.includes('/css-select/') ||
            id.includes('/css-what/') ||
            id.includes('/domhandler/') ||
            id.includes('/domutils/') ||
            id.includes('/htmlparser2/') ||
            id.includes('/domelementtype/') ||
            id.includes('/entities/') ||
            id.includes('/mensch/') ||
            id.includes('/slick/') ||
            id.includes('/web-resource-inliner/')
          ) {
            return 'vendor-juice';
          }

          // Keep tiptap + prosemirror together — always loaded (used in canvas)
          if (id.includes('/@tiptap/') || id.includes('/prosemirror-')) {
            return 'vendor-tiptap';
          }

          // Everything else (antd + rc-* + dayjs + react + dnd-kit + misc) in one
          // vendor chunk to avoid temporal-dead-zone errors from split deps.
          return 'vendor';
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
})
