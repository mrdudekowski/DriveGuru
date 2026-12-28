import { defineConfig } from 'vite'
import vike from 'vike/plugin'

export default defineConfig({
  // GitHub Pages serves this repository below /DriveGuru/ instead of /.
  base: process.env.GITHUB_PAGES_BASE || '/',
  plugins: [
    vike(),
    {
      name: 'driveguru:select-public-assets',
      apply: 'build',
      // Vike sets this for the client environment after reading the root build options.
      // Let finalize-static-output.js copy only the files intended for publication.
      enforce: 'post',
      configEnvironment(name) {
        if (name === 'client') return { build: { copyPublicDir: false } }
      },
    },
  ],
})
