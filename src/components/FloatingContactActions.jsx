import React, { useLayoutEffect, useRef } from 'react'
import { contactLinks } from '../data/contacts'
import './FloatingContactActions.css'

const actions = [
  { id: 'phone', label: 'Позвонить в Драйв Гуру', href: contactLinks.phone.href },
  { id: 'whatsapp', label: 'Написать в WhatsApp', href: contactLinks.whatsapp.href, external: true },
  { id: 'telegram', label: 'Написать в Telegram', href: contactLinks.telegram.href, external: true },
]

export function ContactIcon({ name }) {
  if (name === 'phone') {
    return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.08 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.69a2 2 0 0 1 1.74 2.04Z" />
    </svg>
  }

  if (name === 'whatsapp') {
    return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  }

  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
    <path d="M21.7 4.6 18.4 20c-.2 1.1-.8 1.4-1.7.9l-4.7-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.8 8.8-8c.4-.3-.1-.5-.6-.2L6.3 14 1.7 12.6c-1-.3-1-1 .2-1.5L20 4.1c.8-.3 1.8.2 1.7.5Z" />
  </svg>
}

export default function FloatingContactActions({ headerRef, menuPresent = false, raised = false, inline = false }) {
  const actionsRef = useRef(null)

  useLayoutEffect(() => {
    const actionsElement = actionsRef.current
    const headerElement = headerRef?.current
    if (inline || !actionsElement || !headerElement) return undefined

    let updateFrame = null
    function updatePosition() {
      updateFrame = null
      const rect = headerElement.getBoundingClientRect()
      actionsElement.style.setProperty('--contact-normal-top', `${rect.bottom + 8}px`)
      actionsElement.style.setProperty('--contact-normal-right', `${Math.max(0, window.innerWidth - rect.right)}px`)
      actionsElement.style.setProperty('--contact-header-shift', `${rect.height + 8}px`)
    }
    function schedulePositionUpdate() {
      if (updateFrame === null) updateFrame = window.requestAnimationFrame(updatePosition)
    }

    updatePosition()
    window.addEventListener('scroll', schedulePositionUpdate, { passive: true })
    window.addEventListener('resize', schedulePositionUpdate)
    return () => {
      if (updateFrame !== null) window.cancelAnimationFrame(updateFrame)
      window.removeEventListener('scroll', schedulePositionUpdate)
      window.removeEventListener('resize', schedulePositionUpdate)
    }
  }, [headerRef, inline])

  return <div ref={actionsRef} className={`floating-contact-actions${inline ? ' floating-contact-actions--inline' : ''}${!inline && raised ? ' floating-contact-actions--raised' : ''}`} role="group" aria-label="Связаться с автошколой" hidden={menuPresent}>
    {actions.map(({ id, label, href, external }) => <a key={id} className="floating-contact-actions__button" href={href}
      aria-label={label} title={label} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      <ContactIcon name={id} />
    </a>)}
  </div>
}
