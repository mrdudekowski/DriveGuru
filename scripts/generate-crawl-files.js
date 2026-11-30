import { writeFile } from 'node:fs/promises'

const robots = 'User-agent: *\nAllow: /\nDisallow: /myds\nDisallow: /lc'
await writeFile(new URL('../public/robots.txt', import.meta.url), robots)