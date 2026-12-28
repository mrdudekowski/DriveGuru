import { redirect } from 'vike/abort'
import { legacyPricingRequestTarget } from '../../src/features/lead/requestRoute'
export function guard(pageContext) {
  const target = legacyPricingRequestTarget(pageContext.urlParsed?.searchOriginal || '')
  if (target) throw redirect(target, 301)
}
