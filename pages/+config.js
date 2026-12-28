import vikeReact from 'vike-react/config'
import { adviceArticles } from '../src/content/advice.js'

export default {
  extends: [vikeReact],
  prerender: true,
  // Each static navigation receives its own complete canonical/social head.
  clientRouting: false,
  redirects: {
    ...Object.fromEntries(adviceArticles.map(article => ['/sovety/' + article.slug + '/', '/sovety/#' + article.slug])),
    '/instruktory': '/#team',
  },
  viewport: '',
  favicon: '/favicon.svg',
  lang: 'ru',
  title: 'Drive Guru',
}
