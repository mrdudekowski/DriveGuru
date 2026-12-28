import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { privacyPolicy } from '../../data/contacts'
import { enableMetrika, getAnalyticsConsent, saveAnalyticsConsent } from '../../services/metrika'
import './CookieConsent.css'

const settingsEvent = 'driveguru:open-cookie-settings'

export function openCookieSettings() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(settingsEvent))
}

export default function CookieConsent({ bannerHost }) {
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [settingsMode, setSettingsMode] = useState(false)
  const settingsPanel = useRef(null)
  const settingsTrigger = useRef(null)
  const settingsHeading = useRef(null)
  const focusHeadingOnOpen = useRef(false)

  useEffect(() => {
    const consent = getAnalyticsConsent()
    setVisible(consent === null)
    setReady(true)
    if (consent === true) {
      enableMetrika()

    }
    const openSettings = () => {
      settingsTrigger.current = document.activeElement
      if (settingsHeading.current?.getAttribute('tabindex') === '-1') {
        focusHeadingOnOpen.current = false
        settingsHeading.current.focus()
        return
      }
      focusHeadingOnOpen.current = true
      setSettingsMode(true)
      setVisible(true)
    }
    window.addEventListener(settingsEvent, openSettings)
    return () => window.removeEventListener(settingsEvent, openSettings)
  }, [])

  // Re-align the initial request fragment once the banner has joined normal flow.
  useLayoutEffect(() => {
    if (!ready || !visible || settingsMode || window.location.hash !== '#request') return
    const frame = requestAnimationFrame(() => {
      document.querySelector('.contacts-page #request:target')?.scrollIntoView?.({ behavior: 'instant', block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [ready, visible, settingsMode])

  useLayoutEffect(() => {
    const banner = settingsPanel.current
    if (!banner || settingsMode || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => {
      banner.toggleAttribute('data-offscreen', !entry.isIntersecting)
    })
    observer.observe(banner)
    return () => {
      observer.disconnect()
      banner.removeAttribute('data-offscreen')
    }
  }, [ready, visible, settingsMode, bannerHost])

  useLayoutEffect(() => {
    if (!ready || !visible || !settingsMode) return

    const root = document.documentElement
    const panel = settingsPanel.current
    const header = document.querySelector('.site-header')
    const nav = document.querySelector('.mobile-bottom-nav')
    const viewport = window.visualViewport
    const measuredProperties = [
      '--cookie-settings-top', '--cookie-settings-bottom',
      '--cookie-settings-left', '--cookie-settings-right',
    ]

    root.dataset.cookieSettingsOpen = 'true'

    function measure() {
      const layoutHeight = root.clientHeight || window.innerHeight
      const layoutWidth = root.clientWidth || window.innerWidth
      const viewportTop = viewport?.offsetTop ?? 0
      const viewportLeft = viewport?.offsetLeft ?? 0
      const viewportBottom = viewportTop + (viewport?.height ?? layoutHeight)
      const viewportRight = viewportLeft + (viewport?.width ?? layoutWidth)
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0
      const navRect = nav?.getBoundingClientRect()
      const navTop = navRect?.height > 0 && nav.dataset.keyboardOccluded !== 'true'
        ? navRect.top
        : viewportBottom

      panel.style.setProperty('--cookie-settings-top', `${Math.max(viewportTop, headerBottom, 0)}px`)
      panel.style.setProperty('--cookie-settings-bottom', `${Math.max(layoutHeight - Math.min(viewportBottom, navTop), 0)}px`)
      panel.style.setProperty('--cookie-settings-left', `${Math.max(viewportLeft, 0)}px`)
      panel.style.setProperty('--cookie-settings-right', `${Math.max(layoutWidth - viewportRight, 0)}px`)
    }

    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, { passive: true })
    viewport?.addEventListener('resize', measure)
    viewport?.addEventListener('scroll', measure)
    const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    if (header) resizeObserver?.observe(header)
    if (nav) resizeObserver?.observe(nav)

    const navObserver = nav ? new MutationObserver(measure) : null
    navObserver?.observe(nav, { attributeFilter: ['data-keyboard-occluded'] })

    return () => {
      delete root.dataset.cookieSettingsOpen
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
      viewport?.removeEventListener('resize', measure)
      viewport?.removeEventListener('scroll', measure)
      resizeObserver?.disconnect()
      navObserver?.disconnect()
      measuredProperties.forEach(property => panel.style.removeProperty(property))
    }
  }, [ready, visible, settingsMode])

  useEffect(() => {
    if (!visible || !settingsMode || !focusHeadingOnOpen.current) return
    focusHeadingOnOpen.current = false
    settingsHeading.current?.focus()
  }, [visible, settingsMode])

  function choose(accepted) {
    saveAnalyticsConsent(accepted)
    setVisible(false)
    const trigger = settingsTrigger.current
    settingsTrigger.current = null
    requestAnimationFrame(() => {
      if (trigger?.isConnected) trigger.focus()
      else document.querySelector('#main-content')?.focus({ preventScroll: true })
    })
    if (accepted) {
      enableMetrika()

      return
    }
    if (window.__driveGuruMetrikaStarted) {
      window[`disableYaCounter${113719573}`] = true
      window.location.reload()
    }
  }

  if (!ready || !visible) return null

  const inHero = bannerHost && !settingsMode
  const panel = <aside ref={settingsPanel} className={`cookie-consent${settingsMode ? ' cookie-consent--settings' : ' cookie-consent--banner'}`} aria-label="Настройки файлов cookie">
    <div className="cookie-consent__copy">
      <img src="/icons/cookie.svg" width="40" height="40" alt="" aria-hidden="true" />
      <div>
        {settingsMode && <h2 ref={settingsHeading} tabIndex={-1}>Настройки cookie</h2>}
        <p>Разрешить cookie Яндекс Метрики для анализа посещений?{' '}
          <a href={privacyPolicy.href} aria-label="Политика конфиденциальности" target="_blank" rel="noopener">Политика</a></p>
      </div>
    </div>
    <div className="cookie-consent__actions">
      <button className="cookie-consent__accept" type="button" onClick={() => choose(true)}>{inHero ? 'Принять' : 'Принять аналитику'}</button>
      <button className="cookie-consent__reject" type="button" onClick={() => choose(false)}>Отклонить</button>
    </div>
  </aside>
  return inHero ? createPortal(panel, bannerHost) : panel
}
