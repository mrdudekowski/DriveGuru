import { siteOrigin } from '../data/site.js'

export const metrikaId = 113719573
const productionHost = new URL(siteOrigin).hostname
const analyticsConsentKey = 'driveGuru.analyticsConsent.v1'

export function canTrackMetrika() {
  return typeof window !== 'undefined' && window.location.hostname === productionHost
}

export function getAnalyticsConsent() {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(analyticsConsentKey)
    return value === 'accepted' ? true : value === 'rejected' ? false : null
  } catch {
    return null
  }
}

export function saveAnalyticsConsent(accepted) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(analyticsConsentKey, accepted ? 'accepted' : 'rejected')
  } catch {
    // Without persistent consent the optional counter stays off on the next page load.
  }
}

export function enableMetrika() {
  if (!canTrackMetrika() || getAnalyticsConsent() !== true || window.__driveGuruMetrikaStarted) return
  window.__driveGuruMetrikaStarted = true
  window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments) }
  window.ym.l = Date.now()
  window.ym(metrikaId, 'init', { defer: true, webvisor: false, clickmap: false, trackLinks: false, accurateTrackBounce: false, ecommerce: false, disableYtm: true })
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://mc.yandex.ru/metrika/tag.js'
  script.dataset.driveGuruMetrika = 'true'
  document.head.appendChild(script)
}

export function trackPageview(pathname) {
  if (!canTrackMetrika() || getAnalyticsConsent() !== true || typeof window.ym !== 'function') return
  const url = `${siteOrigin}${pathname}`
  if (window.__driveGuruLastPageview === url) return
  const previous = window.__driveGuruLastPageview
  window.__driveGuruLastPageview = url
  window.ym(metrikaId, 'hit', url, { title: document.title, referer: previous || '' })
}
