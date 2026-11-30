import { defineConfig } from 'vite'
import vike from 'vike/plugin'

export default defineConfig({
  // GitHub Pages serves this repository below /DriveGuru/ instead of /.
  base: process.env.GITHUB_PAGES_BASE || '/',
  plugins: [vike()],
})
