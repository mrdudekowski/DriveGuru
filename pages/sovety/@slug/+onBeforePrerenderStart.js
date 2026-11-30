import { adviceSlugs } from '../../../src/content/advice'

export function onBeforePrerenderStart() {
  return adviceSlugs.map(slug => `/sovety/${slug}/`)
}
