export const primaryNavigation = [
  { href: '/sovety/', label: 'Советы' },
  { href: '/#team', label: 'Команда' },
  { href: '/o-shkole/#osnovatel', label: 'Основатель' },
  { href: '/stoimost/#ceny', label: 'Цены' },
  { href: '/#drug', label: 'Приведи друга' },
  { href: '/kontakty/#adresa', label: 'Адреса' },
  { href: '/prokat/#prokat', label: 'Прокат' },
]

export const secondaryNavigation = [
  { href: '/stoimost/#ceny', label: 'Цены и пакеты' },
  { href: '/kontakty/#adresa', label: 'Как доехать' },
  { href: '/stoimost/#ceny', label: 'Тарифы' },
  { href: '/obuchenie/#etapy', label: 'Как проходит обучение' },
]

export const costQuizLink = { href: '/stoimost/#ceny', label: 'Посмотреть цены' }

export function isActiveRoute(pathname = '/', href, hash = '') {
  const [target, fragment] = (href || '/').split('#', 2)
  const targetPath = target.split('?', 1)[0] || '/'
  const path = (pathname || '/').replace(/\/+$/, '') + '/'
  const samePath = path === targetPath || (targetPath !== '/' && path.startsWith(targetPath))
  if (!samePath) return false
  if (fragment) return hash === `#${fragment}` ? 'location' : false
  return 'page'
}
