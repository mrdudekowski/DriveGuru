
export const siteOrigin = 'https://drive-guru.ru'
export const defaultSocialImage = '/images/hero/vladivostok-after-rain-hero.webp'
export const canonicalUrl = path => new URL(path, siteOrigin).href

// Only indexable, published pages belong here. The policy and the temporary
// Guru Chudes status page keep noindex and are deliberately absent.
export const indexablePaths = [
  '/', '/obuchenie/', '/stoimost/', '/instruktory/', '/o-shkole/',
  '/kontakty/', '/prokat/', '/privesti-druga/', '/sovety/',

]
