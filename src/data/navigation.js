// Vike can provide the deployment prefix on client entry but omit it during prerender.
export function sitePath(path, base = import.meta.env.BASE_URL) {
  const prefix = base?.replace(/\/+$/, '')
  if (!prefix) return path
  if (path === prefix) return '/'
  return path.startsWith(prefix + '/') ? path.slice(prefix.length) : path
}

export const primaryNavigation = [
  { href: '/obuchenie/#etapy', label: 'Обучение' },
  { href: '/stoimost/#ceny', label: 'Цены' },
  { href: '/#team', label: 'Команда' },
  { href: '/kontakty/', label: 'Контакты' },
  { href: '/prokat/#prokat', label: 'Прокат' },
]

export const secondaryNavigationGroups = [
  {
    label: 'О школе',
    links: [{ href: '/o-shkole/#osnovatel', label: 'Основатель' }],
  },
  {
    label: 'Ученикам',
    links: [
      { href: '/podarki/', label: 'Подарочные сертификаты' },
      { href: '/sovety/', label: 'Советы' },
      { href: '/privesti-druga/', label: 'Приведи друга' },
    ],
  },
]

export const mapNavigation = [
  { href: 'https://2gis.ru/vladivostok/geo/70000001091306613', label: '2ГИС', icon: '/assets/images/2gis-ico.webp', external: true },
  { href: 'https://yandex.ru/maps/org/drayv_guru/209434605599', label: 'Яндекс Карты', icon: '/assets/images/yandex-ico.webp', external: true },
]

export const headerCtaLink = { href: '/stoimost/#ceny', label: 'Посмотреть цены' }
export const costQuizLink = { href: '/stoimost/#ceny', label: 'Посмотреть цены' }

export function isActiveRoute(pathname = '/', href, hash = '', { preferLocation = false } = {}) {
  const [target, fragment] = sitePath(href || '/').split('#', 2)
  const targetPath = target.split('?', 1)[0] || '/'
  const path = (pathname || '/').replace(/\/+$/, '') + '/'
  const samePath = path === targetPath || (targetPath !== '/' && path.startsWith(targetPath))
  if (!samePath) return false
  if (fragment === 'adresa' || (preferLocation && targetPath === '/' && fragment)) {
    return hash === `#${fragment}` || hash === `#${encodeURIComponent(fragment)}` ? 'location' : false
  }
  if (preferLocation && targetPath === '/kontakty/' && hash === '#adresa') return false
  return 'page'
}
