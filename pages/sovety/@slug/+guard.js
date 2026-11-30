import { redirect, render } from 'vike/abort'
import { adviceSlugs } from '../../../src/content/advice'

export function guard(pageContext) {
  const slug = pageContext.routeParams.slug
  if (!adviceSlugs.includes(slug)) throw render(404)
  throw redirect(`/sovety/#${slug}`, 301)
}
