import React, { useEffect, useRef, useState } from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import { primaryNavigation, secondaryNavigationGroups, mapNavigation, headerCtaLink as defaultCta, isActiveRoute, sitePath } from '../data/navigation'
import FloatingContactActions, { ContactIcon } from './FloatingContactActions'
import { contactLinks } from '../data/contacts'
import './SiteHeader.css'

const menuBackgroundSelector = 'main, footer, .mobile-bottom-nav, .cookie-consent, .skip-link'

function lockMenuBackground(panel) {
  const bodyStyle = document.body.style
  const overflowProperties = Array.from(bodyStyle)
    .filter((property) => ['overflow', 'overflow-x', 'overflow-y'].includes(property))
    .map((property) => [property, bodyStyle.getPropertyValue(property), bodyStyle.getPropertyPriority(property)])
  const priorInert = new Map()

  function inertBackground() {
    for (const element of document.querySelectorAll(menuBackgroundSelector)) {
      if (element.contains(panel) || priorInert.has(element)) continue
      priorInert.set(element, element.getAttribute('inert'))
      element.setAttribute('inert', '')
    }
  }

  bodyStyle.setProperty('overflow', 'hidden')
  inertBackground()
  const observer = new MutationObserver(inertBackground)
  observer.observe(document.body, { childList: true, subtree: true })

  return () => {
    observer.disconnect()
    bodyStyle.removeProperty('overflow')
    for (const [property, value, priority] of overflowProperties) {
      bodyStyle.setProperty(property, value, priority)
    }
    for (const [element, previousValue] of priorInert) {
      if (previousValue === null) element.removeAttribute('inert')
      else element.setAttribute('inert', previousValue)
    }
  }
}

function getOpacityTransitionTime(element) {
  // Flush the closing class before checking whether the browser started a transition.
  void element.offsetWidth
  if (typeof element.getAnimations === 'function') {
    const opacityTransition = element.getAnimations().some((animation) => (
      animation.transitionProperty === 'opacity' || animation.transitionProperty === 'all'
    ))
    if (!opacityTransition) return 0
  }

  const styles = window.getComputedStyle(element)
  const properties = styles.transitionProperty.split(',').map((value) => value.trim())
  const durations = styles.transitionDuration.split(',').map((value) => value.trim())
  const delays = styles.transitionDelay.split(',').map((value) => value.trim())
  const parseTime = (value) => {
    const amount = Number.parseFloat(value)
    if (!Number.isFinite(amount)) return 0
    return value.endsWith('ms') ? amount : amount * 1000
  }

  if (!properties[0] || !durations[0]) return 300
  const opacityIndex = properties.findIndex((property) => property === 'opacity' || property === 'all')
  if (opacityIndex < 0) return 0
  const time = parseTime(durations[opacityIndex % durations.length] || '0s')
    + parseTime(delays[opacityIndex % delays.length] || '0s')
  return time > 0 ? time : 300
}

function NavigationLinks({ links, pathname, hash = '', setHash, onNavigate, preferLocation = false }) {
  return links.map(({ href, label, icon, external }) => <a key={`${href}-${label}`} href={href}
    target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}
    aria-current={!external ? (isActiveRoute(pathname, href, hash, { preferLocation }) || undefined) : undefined}
    onClick={(event) => {
      const [targetPath, fragment] = sitePath(href).split('#', 2)
      if (!external && fragment && (targetPath || '/') === pathname) setHash?.(`#${fragment}`)
      onNavigate?.({ href, targetPath: external ? null : (targetPath || '/'), fragment, event })
    }}>{icon && <img className="site-header__menu-link-icon" src={icon} alt="" loading="lazy" />}{label}</a>)
}

export default function SiteHeader({ mobileHero }) {
  const pageContext = usePageContext()
  const urlPathname = sitePath(pageContext.urlPathname || (typeof window !== 'undefined' ? window.location.pathname : '/'))
  const normalizedPath = urlPathname.replace(/\/+$/, '') || '/'
  const isHomePage = normalizedPath === '/'
  const headerCtaLink = normalizedPath.endsWith('/stoimost')
    ? { href: '/kontakty/#request', label: 'Помочь с выбором' }
    : isHomePage ? { href: '/kontakty/#request', label: 'Записаться' } : defaultCta
  const menuCtaLink = normalizedPath.endsWith('/stoimost')
    ? headerCtaLink
    : { href: '/kontakty/#request', label: 'Записаться на обучение' }
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuPresent, setMenuPresent] = useState(false)
  const [footerAtTop, setFooterAtTop] = useState(false)
  const [isHeaderHidden, setIsHeaderHidden] = useState(false)
  const [isPhoneMenu, setIsPhoneMenu] = useState(false)
  const [isPrimaryNavHidden, setIsPrimaryNavHidden] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  ))
  const [hash, setHash] = useState('')
  const [isCompact, setIsCompact] = useState(false)
  const menuButton = useRef(null)
  const backToTopButton = useRef(null)
  const menuPanel = useRef(null)
  const header = useRef(null)
  const headerTransitionFocus = useRef(null)
  const previousPath = useRef(normalizedPath)
  const focusAfterClose = useRef(null)
  const menuRoutePending = useRef(false)
  const viewportResizeInProgress = useRef(false)
  const viewportResizeTimer = useRef(null)

  useEffect(() => {
    if (!isHomePage) {
      setIsHeaderHidden(false)
      return undefined
    }

    const footer = document.querySelector('.site-footer')
    const hero = document.querySelector('.home-page #top')
    const headerElement = header.current
    if (!hero || !headerElement) return undefined
    const mobileAction = mobileHero?.querySelector('.hero-cta')

    let updateFrame = null
    const updateHeaderVisibility = () => {
      updateFrame = null
      const heroBottom = hero.getBoundingClientRect().bottom
      const headerBottom = mobileHero ? headerElement.offsetHeight : headerElement.getBoundingClientRect().bottom
      setFooterAtTop(Boolean(footer && footer.getBoundingClientRect().top <= headerBottom))
      const nextHidden = window.scrollY > 1 && (mobileAction
        ? mobileAction.getBoundingClientRect().bottom <= 0
        : heroBottom <= window.innerHeight * .65)
      if (nextHidden) {
        const range = document.documentElement.scrollHeight - window.innerHeight
        const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0
        backToTopButton.current?.style.setProperty('--page-progress', progress.toFixed(4))
      }
      if (nextHidden && !menuPresent && headerElement.contains(document.activeElement)) {
        headerTransitionFocus.current = 'arrow'
      } else if (!nextHidden && document.activeElement === backToTopButton.current) {
        headerTransitionFocus.current = 'brand'
      }
      setIsHeaderHidden(nextHidden)
    }
    const scheduleHeaderVisibilityUpdate = () => {
      if (updateFrame === null) updateFrame = window.requestAnimationFrame(updateHeaderVisibility)
    }

    updateHeaderVisibility()
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleHeaderVisibilityUpdate) : null
    resizeObserver?.observe(document.body)
    const media = mobileHero?.querySelector('.hero-media')
    if (media) resizeObserver?.observe(media)
    window.addEventListener('scroll', scheduleHeaderVisibilityUpdate, { passive: true })
    window.addEventListener('resize', scheduleHeaderVisibilityUpdate)
    return () => {
      if (updateFrame !== null) window.cancelAnimationFrame(updateFrame)
      resizeObserver?.disconnect()
      window.removeEventListener('scroll', scheduleHeaderVisibilityUpdate)
      window.removeEventListener('resize', scheduleHeaderVisibilityUpdate)
    }
  }, [isHomePage, menuPresent, prefersReducedMotion, mobileHero])

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!media) return undefined
    const syncPreference = () => setPrefersReducedMotion(media.matches)
    syncPreference()
    media.addEventListener?.('change', syncPreference)
    return () => media.removeEventListener?.('change', syncPreference)
  }, [])

  useEffect(() => {
    const phoneQuery = window.matchMedia('(max-width: 47.999rem)')
    const hiddenPrimaryQuery = window.matchMedia('(max-width: 68rem)')
    const syncMenuMode = () => {
      setIsPhoneMenu(phoneQuery.matches)
      setIsPrimaryNavHidden(hiddenPrimaryQuery.matches)
    }
    const handleResize = () => {
      viewportResizeInProgress.current = true
      window.clearTimeout(viewportResizeTimer.current)
      viewportResizeTimer.current = window.setTimeout(() => {
        viewportResizeInProgress.current = false
      }, 800)
      syncMenuMode()
    }
    syncMenuMode()
    phoneQuery.addEventListener?.('change', syncMenuMode)
    hiddenPrimaryQuery.addEventListener?.('change', syncMenuMode)
    window.addEventListener('resize', handleResize)
    return () => {
      phoneQuery.removeEventListener?.('change', syncMenuMode)
      hiddenPrimaryQuery.removeEventListener?.('change', syncMenuMode)
      window.removeEventListener('resize', handleResize)
      window.clearTimeout(viewportResizeTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!menuPresent || menuOpen) return undefined
    if (prefersReducedMotion) {
      setMenuPresent(false)
      return undefined
    }
    const panel = menuPanel.current
    if (!panel) return undefined
    const finishExit = (event) => {
      if (event.target === panel && event.propertyName === 'opacity') setMenuPresent(false)
    }
    panel.addEventListener('transitionend', finishExit)
    const transitionTime = getOpacityTransitionTime(panel)
    const fallback = transitionTime > 0
      ? window.setTimeout(() => setMenuPresent(false), transitionTime + 50)
      : null
    if (transitionTime === 0) setMenuPresent(false)
    return () => {
      panel.removeEventListener('transitionend', finishExit)
      if (fallback !== null) window.clearTimeout(fallback)
    }
  }, [menuOpen, menuPresent, prefersReducedMotion])

  useEffect(() => {
    if (previousPath.current === normalizedPath) return
    previousPath.current = normalizedPath
    const menuHadFocus = menuPanel.current?.contains(document.activeElement)
    if (menuHadFocus || (menuRoutePending.current && document.activeElement === document.body)) {
      focusAfterClose.current = () => document.querySelector('main')?.focus({ preventScroll: true })
    }
    menuRoutePending.current = false
    setMenuOpen(false)
    setMenuPresent(false)
  }, [normalizedPath])

  useEffect(() => {
    const bar = header.current.querySelector('.site-header__bar')
    const primary = bar.querySelector('.site-header__primary')
    const actions = bar.querySelector('.site-header__actions')
    const brand = bar.querySelector('.site-header__brand')
    const cta = actions.querySelector('.site-header__cta')
    const burger = menuButton.current
    function updateFit() {
      if (!bar.clientWidth) return
      const barStyle = getComputedStyle(bar)
      const barContentWidth = bar.clientWidth - (parseFloat(barStyle.paddingLeft) || 0) - (parseFloat(barStyle.paddingRight) || 0)
      const actionGap = parseFloat(getComputedStyle(actions).columnGap) || 0
      const actionsWidth = cta.offsetWidth + burger.offsetWidth + actionGap
      if (window.matchMedia('(min-width: 68rem)').matches) {
        const navGap = parseFloat(getComputedStyle(primary).columnGap) || 0
        const links = [...primary.querySelectorAll('a')]
        const naturalNavWidth = links.reduce((total, link) => total + link.getBoundingClientRect().width, 0) + Math.max(0, links.length - 1) * navGap
        const layoutGap = parseFloat(barStyle.columnGap) || 0
        setIsCompact(brand.offsetWidth + naturalNavWidth + actionsWidth + layoutGap * 2 > barContentWidth)
        return
      }
      const gridGap = parseFloat(barStyle.columnGap) || 0
      const columnWidth = (barContentWidth - gridGap * 11) / 12
      const gridSpanWidth = (columns) => columnWidth * columns + gridGap * (columns - 1)

      setIsCompact(primary.offsetWidth > gridSpanWidth(6) || actionsWidth > gridSpanWidth(4))
    }

    updateFit()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateFit)
    for (const element of [bar, primary, cta, burger]) observer?.observe(element)
    window.addEventListener('resize', updateFit)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', updateFit)
    }
  }, [])

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash)
    syncHash()
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('popstate', syncHash)
    return () => {
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('popstate', syncHash)
    }
  }, [urlPathname])

  useEffect(() => {
    if (!menuPresent) return undefined
    const panel = menuPanel.current
    const restoreBackground = isPhoneMenu ? lockMenuBackground(panel) : () => {}
    if (isPhoneMenu) panel.querySelector('a[href]')?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu()
        return
      }
      if (!isPhoneMenu || event.key !== 'Tab') return
      const focusable = [menuButton.current, ...panel.querySelectorAll('a[href], button:not([disabled])')].filter(Boolean)
      const first = focusable[0]
      const last = focusable.at(-1)
      const current = document.activeElement
      const next = event.shiftKey ? last : first
      const boundary = event.shiftKey ? first : last

      if (current === boundary || !focusable.includes(current)) {
        event.preventDefault()
        const target = next ?? panel
        target.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      restoreBackground()
    }
  }, [menuPresent, isPhoneMenu, prefersReducedMotion])

  useEffect(() => {
    if (!menuOpen || isPhoneMenu) return undefined
    const panel = menuPanel.current

    function handleOutsidePointer(event) {
      if (!menuButton.current?.contains(event.target) && !panel.contains(event.target)) {
        closeMenu({ restoreFocus: false })
      }
    }

    function handlePageScroll() {
      if (!viewportResizeInProgress.current) closeMenu({ restoreFocus: false })
    }

    document.addEventListener('pointerdown', handleOutsidePointer)
    window.addEventListener('scroll', handlePageScroll, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointer)
      window.removeEventListener('scroll', handlePageScroll)
    }
  }, [menuOpen, isPhoneMenu])

  useEffect(() => {
    if (menuPresent) return
    const restoreFocus = focusAfterClose.current
    focusAfterClose.current = null
    restoreFocus?.()
  }, [menuPresent, urlPathname])

  function beginMenuClose() {
    setMenuOpen(false)
    if (prefersReducedMotion) setMenuPresent(false)
  }

  function closeMenu({ restoreFocus = true } = {}) {
    focusAfterClose.current = restoreFocus ? () => menuButton.current?.focus({ preventScroll: true }) : null
    beginMenuClose()
  }

  function toggleMenu() {
    if (menuOpen) {
      closeMenu()
      return
    }
    focusAfterClose.current = null
    setMenuPresent(true)
    setMenuOpen(true)
  }

  function returnToTop() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'instant' : 'smooth' })
  }

  function navigateFromMenu({ href, event }) {
    const destination = new URL(href, window.location.href)
    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/'
    const destinationPath = destination.pathname.replace(/\/+$/, '') || '/'
    if (destinationPath !== currentPath) {
      beginMenuClose()
      menuRoutePending.current = true
      return
    }
    event?.preventDefault()
    beginMenuClose()
    if (!destination.hash) {
      focusAfterClose.current = () => {
        document.querySelector('main')?.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      }
      return
    }
    if (window.location.hash !== destination.hash) {
      destination.pathname = window.location.pathname
      window.history.pushState(window.history.state, '', destination)
      setHash(destination.hash)
    }
    const targetId = decodeURIComponent(destination.hash.slice(1))
    const target = document.getElementById(targetId)
    if (!target) return
    focusAfterClose.current = () => {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
      target.focus({ preventScroll: true })
      target.scrollIntoView?.({ block: 'start' })
    }
  }

  const isWideMenu = !isPhoneMenu && !isPrimaryNavHidden && !isCompact
  const addressLink = { href: '/kontakty/#adresa', label: 'Класс и автодром' }
  const addressGroup = { label: 'Адреса', kind: 'addresses', links: [addressLink, ...mapNavigation] }
  const menuSections = isWideMenu
    ? [...secondaryNavigationGroups, addressGroup]
    : [
      { label: 'Основное', kind: 'primary', links: mobileHero ? [...primaryNavigation, { href: '/#sдали', label: 'Видео выпускников' }] : primaryNavigation },
      addressGroup,
      ...secondaryNavigationGroups,
    ]
  const headerClass = [
    'site-header',
    isCompact && 'site-header--compact',
    menuPresent && 'site-header--menu-open',
    isHomePage && isHeaderHidden && !menuPresent && 'site-header--scroll-hidden',
  ].filter(Boolean).join(' ')
  const isHeaderDismissed = isHomePage && isHeaderHidden && !menuPresent

  useEffect(() => {
    const focusTarget = headerTransitionFocus.current
    headerTransitionFocus.current = null
    if (focusTarget === 'arrow' && isHeaderDismissed) backToTopButton.current?.focus({ preventScroll: true })
    if (focusTarget === 'brand' && !isHeaderDismissed) header.current?.querySelector('.site-header__brand')?.focus({ preventScroll: true })
  }, [isHeaderDismissed])

  return <>
  <header ref={header} className={headerClass} data-surface="dark" aria-hidden={isHeaderDismissed || undefined} inert={isHeaderDismissed}>
    <div className="site-header__bar site-grid">
      <a className="site-header__brand" href="/" aria-label="Драйв Гуру"><img src="/icons/logo-v3.svg" width="595" height="271" alt="Драйв Гуру" /></a>
      <nav className="site-header__primary" aria-label="Основная навигация"><NavigationLinks links={primaryNavigation} pathname={urlPathname} hash={hash} setHash={setHash} /></nav>
      <div className="site-header__actions">
        {mobileHero && !menuPresent && <a className="site-header__phone" href={contactLinks.phone.href} aria-label="Позвонить в Драйв Гуру"><ContactIcon name="phone" /></a>}
        <a className="button-primary site-header__cta" href={headerCtaLink.href}>{headerCtaLink.label}</a>
        <button className="site-header__menu-button" type="button" ref={menuButton}
          aria-label={menuOpen ? 'Закрыть меню' : 'Меню'} aria-expanded={menuOpen} aria-controls="site-menu" onClick={toggleMenu}>
          <svg className="site-header__menu-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
            <path className="site-header__menu-icon-line site-header__menu-icon-line--top-bottom" d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22" />
            <path className="site-header__menu-icon-line" d="M7 16 27 16" />
          </svg>
        </button>
      </div>
    </div>
    <div ref={menuPanel} className={`site-header__menu${menuOpen ? ' site-header__menu--open' : ' site-header__menu--closing'}${isWideMenu ? ' site-header__menu--wide' : ' site-header__menu--expanded'}`} id="site-menu"
      role={isPhoneMenu ? 'dialog' : undefined} aria-modal={isPhoneMenu ? 'true' : undefined} aria-label={isPhoneMenu ? 'Навигация' : undefined}
      hidden={!menuPresent} tabIndex={isPhoneMenu ? -1 : undefined}>
      <div className="site-header__menu-inner">
        <nav aria-label="Разделы" inert={!menuOpen}>
          {mobileHero && !isPhoneMenu && <FloatingContactActions inline />}
          <div className="site-header__menu-sections site-container">
            {menuSections.map(({ label, kind, links }) => <section className={`site-header__menu-group${kind ? ` site-header__menu-group--${kind}` : ''}`} key={label} aria-label={label}>
              <h2 className="site-header__menu-group-title">{label}</h2>
              <ul className="site-header__menu-links">
                {links.map((link) => <li key={`${link.href}-${link.label}`}><NavigationLinks links={[link]} pathname={urlPathname} hash={hash} setHash={setHash} onNavigate={navigateFromMenu} preferLocation={isPhoneMenu} /></li>)}
              </ul>
            </section>)}
            {isPhoneMenu && <section className="site-header__menu-group site-header__menu-contacts" aria-label="Связаться">
              <h2 className="site-header__menu-group-title">Связаться</h2>
              <FloatingContactActions inline />
            </section>}
          </div>
        </nav>
        {isPhoneMenu && <a className="button-primary site-header__menu-cta" href={menuCtaLink.href} inert={!menuOpen} onClick={event => navigateFromMenu({ href: menuCtaLink.href, event })}>{menuCtaLink.label}</a>}
      </div>
    </div>
  </header>
  {normalizedPath !== '/kontakty' && <FloatingContactActions headerRef={header} menuPresent={menuPresent || footerAtTop} raised={isHeaderDismissed} />}
  <button ref={backToTopButton} className={`site-header__back-to-top${isHeaderDismissed ? ' site-header__back-to-top--visible' : ''}`} type="button"
    aria-label="Наверх" aria-hidden={!isHeaderDismissed || undefined} inert={!isHeaderDismissed} onClick={returnToTop}>
    <svg viewBox="0 0 52 52" aria-hidden="true" focusable="false">
      <circle className="back-top-track" cx="26" cy="26" r="22" />
      <circle className="back-top-progress" cx="26" cy="26" r="22" pathLength="1" transform="rotate(-90 26 26)" />
      <path d="M26 35V17m-8 8 8-8 8 8" />
    </svg>
  </button>
  </>
}
