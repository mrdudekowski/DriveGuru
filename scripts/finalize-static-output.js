import { cp, readdir, readFile, rename, rmdir, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// Keep canonical character references at their project paths. They and
// the unexported design assets are not part of the public site.
const publicDir = fileURLToPath(new URL('../public/', import.meta.url))
const clientDir = fileURLToPath(new URL('../dist/client/', import.meta.url))
const sourceFiles = [
  /^images\/charactermap(?:ref$|[.-])/,
  /^assets\/Логотипы Драйв Гуру$/,
  /^assets\/images\/generated\/.+\.png$/,
  /^assets\/images\/generated\/training\/training-city-golden-bridge-wheel-v[1-5]\.webp$/,
  /^assets\/images\/prokat-bento-.+\.png$/,
  /^images\/hero\/vladivostok-after-rain-.+\.png$/,
  // Legacy videos 1–6 are byte-identical copies of the published clips 09–14.
  /^assets\/videos\/[1-6]\.mp4$/,
]
await cp(publicDir, clientDir, {
  recursive: true,
  filter(path) {
    const asset = relative(publicDir, path).split(sep).join('/')
    return !sourceFiles.some(pattern => pattern.test(asset))
  },
})

// Vike emits extension routes as directories. Preserve the existing public
// URL as a real HTML file so static hosts do not redirect it to a trailing slash.
const policyDirectory = new URL('../dist/client/politika.html/', import.meta.url)
const temporaryFile = new URL('../dist/client/politika-output.html', import.meta.url)
await rename(new URL('index.html', policyDirectory), temporaryFile)
await rmdir(policyDirectory)
await rename(temporaryFile, new URL('../dist/client/politika.html', import.meta.url))

const base = process.env.GITHUB_PAGES_BASE
if (base && base !== '/') {
  const outputDirectory = fileURLToPath(new URL('../dist/client/', import.meta.url))
  const rootPaths = /(?<![:\w\\])\/(?:assets|images|icons|education|obuchenie|stoimost|instruktory|o-shkole|kontakty|prokat|podarki|privesti-druga|sovety|rasschet|guru-chudes|politika|favicon\.svg|booking\.htm|lc\.htm|licenziya\.pdf|svedeniya-ob-obrazovateln(?:o|oi)-organizacii\.htm|robots\.txt|sitemap\.xml)(?=[/?#.'"\s),]|$)/g
  // Only rewrite home links. A bare slash also occurs in framework routing,
  // page IDs, React keys and string operations in the generated JavaScript.
  const rootHome = /((?:href[=:]|url=)["'`])\/(?=["'`#?])/g
  const relativeAssets = /((?:href|src|poster|data-src)=["'])assets\//g
  const textExtensions = new Set(['.html', '.htm', '.js', '.css', '.json', '.svg', '.txt', '.xml', '.webmanifest'])

  async function rewriteFiles(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) {
        await rewriteFiles(path)
      } else if (textExtensions.has(entry.name.slice(entry.name.lastIndexOf('.')))) {
        const contents = await readFile(path, 'utf8')
        const rewritten = contents
          // Some Vike-generated asset URLs already contain the configured base.
          .replaceAll(`${base}/`, base)
          .replace(rootPaths, (url, offset, source) => {
            // Paths without a trailing slash in JS are also compared against
            // Vike's base-relative urlPathname. Keep those route IDs intact.
            if (path.endsWith('.js') && !url.includes('.') && source[offset + url.length] !== '/') return url
            return base + url.slice(1)
          })
          .replace(rootHome, `$1${base}`)
          .replace(relativeAssets, `$1${base}assets/`)
        if (rewritten !== contents) await writeFile(path, rewritten)
      }
    }
  }

  await rewriteFiles(outputDirectory)
}
