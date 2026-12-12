import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the build runs from any path, including the itch.io zip
// where index.html sits at the archive root.
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      // Source-folder split: the framework lives in src/kit, the deployed game
      // in src/games/<game>. Point @game elsewhere to ship a different game.
      '@kit/': fileURLToPath(new URL('./src/kit/', import.meta.url)),
      '@game/': fileURLToPath(new URL('./src/games/tug-of-war/', import.meta.url)),
      '@shared/': fileURLToPath(new URL('../shared/', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/hub': {
        target: 'http://127.0.0.1:5000',
        ws: true,
      },
    },
    fs: {
      allow: ['..'],
    },
  },
})
