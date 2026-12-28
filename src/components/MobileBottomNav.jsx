import { sitePath } from '../data/navigation'
import React, { useEffect, useRef, useState } from 'react'
import './MobileBottomNav.css'

const navPaths = new Set(['/', '/obuchenie', '/stoimost', '/o-shkole', '/prokat', '/kontakty',
  '/podarki', '/sovety', '/privesti-druga', '/guru-chudes'])

const tabs = [
  { href: '/', label: 'Главная', icon: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z' },
  { href: '/obuchenie/#etapy', label: 'Обучение', icon: 'm2 9 10-5 10 5-10 5z M6 11v5c3.5 3 8.5 3 12 0v-5 M22 9v7' },
  { href: '/stoimost/#ceny', label: 'Цены', icon: 'M3 3h8l10 10-8 8L3 11z M7.5 7.5h.01' },
  { href: '/kontakty/', label: 'Контакты', icon: 'M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z' },
]

const textEntry = 'textarea, [contenteditable]:not([contenteditable="false"]), input:is(:not([type]), [type="text"], [type="tel"], [type="email"], [type="url"], [type="search"], [type="password"], [type="number"])'

function normalizePathname(pathname) {
  return pathname ? sitePath(pathname).split('#', 1)[0].replace(/\/+$/, '') || '/' : ''
}

export function hasMobileBottomNav(pathname) {
  const path = normalizePathname(pathname)
  return navPaths.has(path) || path.startsWith('/sovety/')
}

export default function MobileBottomNav({ pathname }) {
  const path = normalizePathname(pathname)
  const mounted = hasMobileBottomNav(pathname)
  const nav = useRef(null)
  const [keyboardOccluded, setKeyboardOccluded] = useState(false)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!mounted || !viewport) return undefined

    let wasOccluded = false
    function syncKeyboardOcclusion() {
      const hitTarget = nav.current?.firstElementChild?.getBoundingClientRect()
      const visibleBottom = viewport.offsetTop + viewport.height
      const active = document.activeElement
      const editing = active?.matches(textEntry) && !active.matches('[readonly], [inputmode="none"]')

      // Keep the measured target in the layout while hidden so the next resize can restore it.
      wasOccluded = Boolean(
        hitTarget?.width && viewport.scale === 1 && hitTarget.bottom > visibleBottom && (editing || wasOccluded),
      )
      setKeyboardOccluded(wasOccluded)
    }

    syncKeyboardOcclusion()
    viewport.addEventListener('resize', syncKeyboardOcclusion)
    viewport.addEventListener('scroll', syncKeyboardOcclusion)
    document.addEventListener('focusin', syncKeyboardOcclusion)
    return () => {
      viewport.removeEventListener('resize', syncKeyboardOcclusion)
      viewport.removeEventListener('scroll', syncKeyboardOcclusion)
      document.removeEventListener('focusin', syncKeyboardOcclusion)
    }
  }, [mounted])

  if (!mounted) return null

  return <nav
    ref={nav}
    className="mobile-bottom-nav"
    aria-label="Быстрая навигация"
    data-keyboard-occluded={keyboardOccluded ? 'true' : undefined}
  >
    {tabs.map(({ href, label, icon }) => <a
      key={href}
      className="mobile-bottom-nav__link"
      href={href}
      aria-current={path === normalizePathname(href) ? 'page' : undefined}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d={icon} />
      </svg>
      <span>{label}</span>
    </a>)}
  </nav>
}
