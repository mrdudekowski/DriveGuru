import React, { useEffect, useRef, useState } from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import { primaryNavigation, secondaryNavigation, costQuizLink, isActiveRoute } from '../data/navigation'
import './SiteHeader.css'

const menuBackgroundSelector = 'main, footer, .mobile-bottom-nav, .cookie-consent, .skip-link'

function getColorLuminance(color) {
  const channels = color.match(/[\d.]+/g)?.map(Number)
  if (!channels || channels.length < 3 || (channels[3] ?? 1) < 0.9) return null
  const [red, green, blue] = channels.slice(0, 3).map((channel) => {
    const normalized = channel / 255
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
  })
  return red * 0.2126 + green * 0.7152 + blue * 0.0722
}

function getImageLuminance(image, x, y) {
  if (!(image instanceof HTMLImageElement) || !image.complete || !image.naturalWidth) return null
  try {
    const rect = image.getBoundingClientRect()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return null
    const objectFit = getComputedStyle(image).objectFit
    const scale = objectFit === 'contain'
      ? Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight)
      : objectFit === 'cover'
        ? Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight)
        : 1
    const renderedWidth = objectFit === 'fill' ? rect.width : image.naturalWidth * scale
    const renderedHeight = objectFit === 'fill' ? rect.height : image.naturalHeight * scale
    const objectPosition = getComputedStyle(image).objectPosition.match(/[\d.]+%/g)?.map((value) => parseFloat(value) / 100) ?? [0.5, 0.5]
    const left = rect.left + (rect.width - renderedWidth) * (objectPosition[0] ?? 0.5)
    const top = rect.top + (rect.height - renderedHeight) * (objectPosition[1] ?? 0.5)
    const sourceX = Math.max(0, Math.min(image.naturalWidth - 1, Math.floor((x - left) * image.naturalWidth / renderedWidth)))
    const sourceY = Math.max(0, Math.min(image.naturalHeight - 1, Math.floor((y - top) * image.naturalHeight / renderedHeight)))
    context.drawImage(image, sourceX, sourceY, 1, 1, 0, 0, 1, 1)
    const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data
    if (alpha < 230) return null
    return getColorLuminance(`rgb(${red} ${green} ${blue})`)
  } catch {
    // Cross-origin or not-yet-decodable images fall back to their surface color.
    return null
  }
}

function getGradientLuminance(backgroundImage) {
  const colors = backgroundImage.match(/rgba?\([^)]+\)/g) ?? []
  const luminances = colors.map(getColorLuminance).filter((value) => value !== null)
  return luminances.length ? luminances.reduce((sum, value) => sum + value, 0) / luminances.length : null
}

function getSurfaceAtPoint(x, y, header) {
  const elements = document.elementsFromPoint?.(x, y) ?? [document.elementFromPoint?.(x, y)].filter(Boolean)
  const element = elements.find((candidate) => !header.contains(candidate) && !candidate.closest('.site-header__menu'))
  if (!element) return null

  const image = element instanceof HTMLImageElement ? element : element.closest('img')
  const imageLuminance = image ? getImageLuminance(image, x, y) : null
  if (imageLuminance !== null) return imageLuminance < 0.42

  const declaredSurface = element.closest('[data-home-surface="dark"], [data-home-surface="light"], [data-surface="dark"], [data-surface="light"]')
  if (declaredSurface) {
    const surface = declaredSurface.dataset.homeSurface ?? declaredSurface.dataset.surface
    return surface === 'dark'
  }

  for (let ancestor = element; ancestor && ancestor !== document.documentElement; ancestor = ancestor.parentElement) {
    const luminance = getColorLuminance(getComputedStyle(ancestor).backgroundColor)
    if (luminance !== null) return luminance < 0.42
  }
  for (let ancestor = element; ancestor && ancestor !== document.documentElement; ancestor = ancestor.parentElement) {
    const luminance = getGradientLuminance(getComputedStyle(ancestor).backgroundImage)
    if (luminance !== null) return luminance < 0.42
  }
  return null
}

function getHeaderSurface(header) {
  const rect = header.getBoundingClientRect()
  const y = Math.min(window.innerHeight - 1, Math.max(0, rect.top + rect.height / 2))
  const points = [0.18, 0.38, 0.62, 0.82].map((ratio) => getSurfaceAtPoint(rect.left + rect.width * ratio, y, header))
    .filter((value) => value !== null)
  if (!points.length) return document.querySelector('.home-page')?.dataset.surface === 'dark' ? 'dark' : 'light'
  return points.filter(Boolean).length > points.length / 2 ? 'dark' : 'light'
}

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

function NavigationLinks({ links, pathname, hash = '', setHash, onNavigate }) {
  return links.map(({ href, label }) => <a key={`${href}-${label}`} href={href}
    aria-current={isActiveRoute(pathname, href, hash) || undefined}
    onClick={(event) => {
      const [targetPath, fragment] = href.split('#', 2)
      if (fragment && (targetPath || '/') === pathname) setHash?.(`#${fragment}`)
      onNavigate?.({ href, targetPath: targetPath || '/', fragment, event })
    }}>{label}</a>)
}

export default function SiteHeader() {
  const { urlPathname } = usePageContext()
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuPresent, setMenuPresent] = useState(false)
  const [isPhoneMenu, setIsPhoneMenu] = useState(false)
  const [isPrimaryNavHidden, setIsPrimaryNavHidden] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  ))
  const [hash, setHash] = useState('')
  const [surface, setSurface] = useState('light')
  const [isCompact, setIsCompact] = useState(false)
  const [mapsOverflow, setMapsOverflow] = useState(false)
  const menuButton = useRef(null)
  const menuPanel = useRef(null)
  const header = useRef(null)
  const previousPath = useRef(urlPathname)
  const focusAfterClose = useRef(null)
  const menuRoutePending = useRef(false)
  const viewportResizeInProgress = useRef(false)
  const viewportResizeTimer = useRef(null)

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
    const hiddenPrimaryQuery = window.matchMedia('(max-width: 86rem)')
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
    if (previousPath.current === urlPathname) return
    previousPath.current = urlPathname
    const menuHadFocus = menuPanel.current?.contains(document.activeElement)
    if (menuHadFocus || (menuRoutePending.current && document.activeElement === document.body)) {
      focusAfterClose.current = () => document.querySelector('main')?.focus({ preventScroll: true })
    }
    menuRoutePending.current = false
    setMenuOpen(false)
    setMenuPresent(false)
  }, [urlPathname])

  useEffect(() => {
    const bar = header.current.querySelector('.site-header__bar')
    const primary = bar.querySelector('.site-header__primary')
    const actions = bar.querySelector('.site-header__actions')
    const maps = actions.querySelector('.site-header__maps')
    const cta = actions.querySelector('.site-header__cta')
    const burger = menuButton.current

    function updateFit() {
      if (!bar.clientWidth) return
      const barStyle = getComputedStyle(bar)
      const gridGap = parseFloat(barStyle.columnGap) || 0
      const barContentWidth = bar.clientWidth - (parseFloat(barStyle.paddingLeft) || 0) - (parseFloat(barStyle.paddingRight) || 0)
      const columnWidth = (barContentWidth - gridGap * 11) / 12
      const gridSpanWidth = (columns) => columnWidth * columns + gridGap * (columns - 1)
      const actionGap = parseFloat(getComputedStyle(actions).columnGap) || 0
      const actionsWidth = maps.offsetWidth + cta.offsetWidth + burger.offsetWidth + actionGap * 2

      setIsCompact(primary.offsetWidth > gridSpanWidth(6) || actionsWidth > gridSpanWidth(4))
      setMapsOverflow(actionsWidth > gridSpanWidth(10))
    }

    updateFit()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateFit)
    for (const element of [bar, primary, maps, cta, burger]) observer?.observe(element)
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
    const syncSurface = () => setSurface(getHeaderSurface(header.current))
    let frame = 0
    const scheduleSync = () => {
      if (frame) return
      const requestFrame = window.requestAnimationFrame?.bind(window) ?? ((callback) => window.setTimeout(callback, 0))
      frame = requestFrame(() => {
        frame = 0
        syncSurface()
      })
    }
    syncSurface()
    window.addEventListener('scroll', scheduleSync, { passive: true })
    window.addEventListener('resize', scheduleSync)
    return () => {
      window.removeEventListener('scroll', scheduleSync)
      window.removeEventListener('resize', scheduleSync)
      if (frame) {
        if (window.cancelAnimationFrame) window.cancelAnimationFrame(frame)
        else window.clearTimeout(frame)
      }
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
      const focusable = [...panel.querySelectorAll('a[href], button:not([disabled])'), menuButton.current].filter(Boolean)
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
    if (!destination.hash) return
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
  const menuLinks = isWideMenu ? secondaryNavigation : [...primaryNavigation, ...secondaryNavigation]
  const headerClass = [
    'site-header',
    isCompact && 'site-header--compact',
    mapsOverflow && 'site-header--maps-overflow',
    menuPresent && 'site-header--menu-open',
  ].filter(Boolean).join(' ')

  return <header ref={header} className={headerClass} data-surface={surface}>
    <div className="site-header__bar site-grid">
      <a className="site-header__brand" href="/" aria-label="Драйв Гуру"><img src="/images/brand/logo-v3.webp" width="595" height="271" alt="Драйв Гуру" /></a>
      <nav className="site-header__primary" aria-label="Основная навигация"><NavigationLinks links={primaryNavigation} pathname={urlPathname} hash={hash} setHash={setHash} /></nav>
      <div className="site-header__actions">
        <div className="site-header__maps">
          <a href="https://2gis.ru/vladivostok/geo/70000001091306613" target="_blank" rel="noopener" className="site-header__map" title="Мы на 2ГИС" aria-label="Мы на 2ГИС"><img src="/assets/images/2gis-ico.webp" alt="" loading="lazy" /></a>
          <a href="https://yandex.ru/maps/org/drayv_guru/209434605599" target="_blank" rel="noopener" className="site-header__map" title="Мы на Яндекс Картах" aria-label="Мы на Яндекс Картах"><img src="/assets/images/yandex-ico.webp" alt="" loading="lazy" /></a>
        </div>
        <a className="button-primary site-header__cta" href={costQuizLink.href}>{costQuizLink.label}</a>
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
      data-surface={surface} hidden={!menuPresent} tabIndex={isPhoneMenu ? -1 : undefined}>
      <div className="site-header__menu-inner">
        <div className="site-header__menu-top site-container">
          <span className="site-header__menu-label">Навигация</span>
        </div>
        <nav aria-label="Разделы" inert={!menuOpen}><ul className="site-header__menu-links site-container">
          {menuLinks.map(({ href, label }) => <li key={`${href}-${label}`}><NavigationLinks links={[{ href, label }]} pathname={urlPathname} hash={hash} setHash={setHash} onNavigate={navigateFromMenu} /></li>)}
        </ul></nav>
      </div>
    </div>
  </header>
}
