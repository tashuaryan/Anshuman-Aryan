import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/')
          if (!norm.includes('/node_modules/')) return
          if (norm.includes('/node_modules/@tiptap/') || norm.includes('/node_modules/prosemirror')) {
            return 'editor-vendor'
          }
          if (norm.includes('/node_modules/@supabase/')) return 'supabase'
          if (norm.includes('/node_modules/motion/') || norm.includes('/node_modules/framer-motion/')) {
            return 'motion'
          }
          if (
            norm.includes('/node_modules/react/') ||
            norm.includes('/node_modules/react-dom/') ||
            norm.includes('/node_modules/react-router/') ||
            norm.includes('/node_modules/react-router-dom/') ||
            norm.includes('/node_modules/scheduler/')
          ) {
            return 'react-vendor'
          }
        },
      },
    },
  },
})
