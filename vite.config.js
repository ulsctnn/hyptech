import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: isSsrBuild
    ? {}
    : {
        rollupOptions: {
          output: {
            // three.js gets a chunk of its own: only the home hero imports it (dynamically), so no other
            // page ever downloads it, and the hero's own code can change without busting its cache
            manualChunks(id) {
              if (id.includes('/node_modules/three/')) return 'three'
            },
          },
        },
        // that lazy three chunk is the only one over the default 500 kB, by design
        chunkSizeWarningLimit: 720,
      },
}))
