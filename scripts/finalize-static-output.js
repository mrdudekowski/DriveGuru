import { readdir, readFile, rename, rmdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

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
  const rootPaths = /(?<![:\w])\/(?:assets|images|icons|education|obuchenie|stoimost|instruktory|o-shkole|kontakty|prokat|privesti-druga|sovety|rasschet|guru-chudes|politika|favicon\.svg|booking\.htm|lc\.htm|licenziya\.pdf|svedeniya-ob-obrazovateln(o|oi)-organizacii\.htm|robots\.txt|sitemap\.xml)(?=[/?#.'"\s),]|$)/g
  const rootHome = /(["'`=:(\s])\/(?=["'`#?])/g
  const relativeAssets = /((?:href|src|poster|data-src)=["'])assets\//g
  const textExtensions = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt', '.xml', '.webmanifest'])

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
          .replace(rootPaths, path => `${base}${path}`.replace(`${base}/`, base))
          .replace(rootHome, `$1${base}`)
          .replace(relativeAssets, `$1${base}assets/`)
        if (rewritten !== contents) await writeFile(path, rewritten)
      }
    }
  }

  await rewriteFiles(outputDirectory)
}
