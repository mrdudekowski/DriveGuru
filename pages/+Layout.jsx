import { sitePath } from '../src/data/navigation'
import React from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import SiteHeader from '../src/components/SiteHeader'
import MobileBottomNav, { hasMobileBottomNav } from '../src/components/MobileBottomNav'
import SiteFooter from '../src/components/SiteFooter'
import CookieConsent from '../src/features/consent/CookieConsent'
import { publicContacts } from '../src/data/contacts'
import '../src/styles/tokens.css'
import '../src/styles/base.css'
import '../src/styles/layout.css'

export default function Layout({ children }) {
  const pageContext = usePageContext()
  const urlPathname = sitePath(pageContext.urlPathname || (typeof window !== 'undefined' ? window.location.pathname : '/'))
  const showMobileNav = hasMobileBottomNav(urlPathname)

  return <>
    <a className="skip-link" href="#main-content">Перейти к содержанию</a>
    <SiteHeader />
    {showMobileNav && <MobileBottomNav pathname={urlPathname} />}
    <CookieConsent />
    <div className={showMobileNav ? 'site-page-content site-page-content--with-mobile-nav' : 'site-page-content'}>
      <main className="site-main" id="main-content" tabIndex={-1}>{children}</main>
      <SiteFooter contacts={publicContacts} />
    </div>
  </>
}
