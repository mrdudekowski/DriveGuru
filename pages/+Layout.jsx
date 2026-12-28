import { sitePath } from '../src/data/navigation'
import React, { useLayoutEffect, useState } from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import SiteHeader from '../src/components/SiteHeader'
import MobileBottomNav, { hasMobileBottomNav } from '../src/components/MobileBottomNav'
import SiteFooter from '../src/components/SiteFooter'
import CookieConsent from '../src/features/consent/CookieConsent'
import { publicContacts } from '../src/data/contacts'
import '../src/styles/tokens.css'
import '../src/styles/base.css'
import '../src/styles/layout.css'

// A collapsing answer above the tapped heading can pull it behind the sticky header.
function keepDisclosureVisible(event) {
  const trigger = event.target.closest('details[name] > summary, [data-team-toggle], [data-price-faq-trigger]')
  if (!trigger) return
  const item = trigger.closest('details, [data-team-card], [data-price-faq]')
  if (item.open || trigger.getAttribute('aria-expanded') === 'true') return
  const group = item.closest('.pricing-story__support') || item.parentElement
  const previous = group.querySelector('details[name][open], [data-team-card].is-revealed, [data-price-faq].is-open')
  if (!previous || !(previous.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING)) return
  const clearance = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  const limit = Math.min(clearance, trigger.getBoundingClientRect().top)
  const follow = () => {
    if (!trigger.isConnected || !(item.open || trigger.getAttribute('aria-expanded') === 'true')) return
    const top = trigger.getBoundingClientRect().top
    if (top < limit - 0.5) window.scrollBy({ top: top - limit, behavior: 'instant' })
  }
  if (typeof ResizeObserver === 'undefined') return requestAnimationFrame(follow)
  // Native details transitions aren't consistently exposed by getAnimations().
  const observer = new ResizeObserver(follow)
  observer.observe(previous)
  window.setTimeout(() => observer.disconnect(), 600)
}

export default function Layout({ children }) {
  const pageContext = usePageContext()
  const urlPathname = sitePath(pageContext.urlPathname || (typeof window !== 'undefined' ? window.location.pathname : '/'))
  const showMobileNav = hasMobileBottomNav(urlPathname)
  const [mobileHero, setMobileHero] = useState(null)
  useLayoutEffect(() => {
    const hero = document.querySelector('.home-page #top')
    if (!hero) {
      setMobileHero(null)
      return
    }
    // Match MobileHero.css, including short touch screens in landscape.
    const media = window.matchMedia('(width < 48rem), (pointer: coarse) and (width < 60rem) and (height <= 30rem)')
    const syncHero = () => setMobileHero(media.matches ? hero : null)
    syncHero()
    media.addEventListener?.('change', syncHero)
    return () => media.removeEventListener?.('change', syncHero)
  }, [urlPathname])

  return <>
    <a className="skip-link" href="#main-content">Перейти к содержанию</a>
    <SiteHeader mobileHero={mobileHero} />
    {showMobileNav && <MobileBottomNav pathname={urlPathname} />}
    <CookieConsent bannerHost={mobileHero} />
    <div className={showMobileNav ? 'site-page-content site-page-content--with-mobile-nav' : 'site-page-content'}>
      <main className="site-main" id="main-content" tabIndex={-1} onClickCapture={keepDisclosureVisible}>{children}</main>
      <SiteFooter contacts={publicContacts} />
    </div>
  </>
}
