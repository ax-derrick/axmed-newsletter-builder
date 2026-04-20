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
          if (id.includes('node_modules')) {
            if (id.includes('@tiptap') || id.includes('prosemirror')) return 'vendor-tiptap';
            if (id.includes('antd') || id.includes('@ant-design')) return 'vendor-antd';
            if (id.includes('@dnd-kit')) return 'vendor-dnd';
            if (id.includes('juice') || id.includes('cheerio') || id.includes('parse5')) return 'vendor-juice';
            if (id.includes('react') || id.includes('scheduler')) return 'vendor-react';
            return 'vendor';
          }
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
})
