import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const fromWeb = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// Relative base so the build runs from any path, including the itch.io zip
// where index.html sits at the archive root.
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      // Source-folder split: the kit is the GameKit submodule checked out at
      // the repo root, the deployed game lives in src/games/<game>. Point
      // @game elsewhere to ship a different game.
      '@kit': fromWeb('../gamekit/web/src/kit'),
      '@game': fromWeb('./src/games/tug-of-war'),
      '@shared': fromWeb('../shared'),
      // The kit lives outside this package, so pin its bare imports to the
      // app's single copy instead of letting resolution climb out of web/.
      react: fromWeb('./node_modules/react'),
      'react-dom': fromWeb('./node_modules/react-dom'),
      '@microsoft/signalr': fromWeb('./node_modules/@microsoft/signalr'),
    },
    dedupe: ['react', 'react-dom'],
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
