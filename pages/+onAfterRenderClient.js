import { trackPageview } from '../src/services/metrika'

export function onAfterRenderClient(pageContext) {
  trackPageview(pageContext.urlPathname)
}
