import React, { useEffect, useId, useRef, useState } from 'react'
import { useConfig } from 'vike-react/useConfig'
import LeadForm from '../../src/features/lead/LeadForm'
import { resolvePricingLeadContext } from '../../src/features/lead/leadContext'
import FloatingContactActions from '../../src/components/FloatingContactActions'
import ContactsVisit from './ContactsVisit'
import { autodrome, office } from '../../src/content/locations'
import './contacts-page.css'
import './contacts-request.css'
import '../../src/components/CollapseMotion.css'

function OfficeHours() {
  const [open, setOpen] = useState(false)
  const id = useId()
  return <div className="contacts-request__hours">
    <button type="button" className="contacts-hours__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>
      Часы работы <span aria-hidden="true">+</span>
    </button>
    <div className="collapse-motion" id={id} aria-hidden={!open} inert={!open}>
    <div><dl>{office.schedule.map(({ days, time, note }) => <div key={days} className="contacts-request__hours-row">
      <dt>{days}</dt><dd>{time}</dd>{note && <dd className="contacts-request__hours-note">{note}</dd>}
    </div>)}</dl></div>
    </div>
  </div>
}

export default function Page() {
  useConfig()({ title: 'Контакты и заявка на обучение | Драйв Гуру' })
  // Hydrate the same generic form for server-rendered and prerendered requests.
  const [query, setQuery] = useState('')
  const firstScreen = useRef(null)
  const [showNext, setShowNext] = useState(true)
  useEffect(() => { setQuery(window.location.search) }, [])
  useEffect(() => {
    let frame = null
    const update = () => {
      frame = null
      if (firstScreen.current) setShowNext(firstScreen.current.getBoundingClientRect().bottom > window.innerHeight * .25)
    }
    const schedule = () => { if (frame === null) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [])
  function showVisit() {
    const visit = document.getElementById('adresa')
    if (!visit) return
    visit.focus({ preventScroll: true })
    visit.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
  }
  const context = resolvePricingLeadContext(new URLSearchParams(query))
  return <div className="source-page contacts-page">
    <div className="contacts-screen" ref={firstScreen}>
    <section className="contacts-request site-container" aria-labelledby="contacts-title">
      <header className="contacts-request__intro">
        <p className="contacts-request__eyebrow">Контакты</p>
        <h1 id="contacts-title">Давай<br /><span>знакомиться.</span></h1>
        <div className="contacts-quick">
          <a href="#adresa">Класс · {office.address}, {office.room} <span aria-hidden="true">↓</span></a>
          <a href="#autodrome">Автодром · {autodrome.address} <span aria-hidden="true">↓</span></a>
        </div>
        <div className="contacts-request__contact-details">
        <div className="contacts-channels">
          <p className="contacts-channels__label">Позвонить или написать</p>
          <FloatingContactActions inline />
        </div>
        </div>
        <OfficeHours />
        <a className="contacts-programs" href="/stoimost/#ceny">
          <span className="contacts-programs__visual" aria-hidden="true">
            <span><img src="/assets/images/generated/pricing/transmission-automatic.webp" alt="" decoding="async" /></span>
            <span><img src="/assets/images/generated/pricing/transmission-manual.webp" alt="" decoding="async" /></span>
          </span>
          <span className="contacts-programs__copy">
            <strong>Автомат и механика</strong>
            <span>Программы и цены <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13" /></svg></span>
          </span>
        </a>
      </header>
      <div className="contacts-request__panel" id="request"><LeadForm source="contacts" context={context} headingLevel={2} showDirectContacts={false} compact /></div>
    </section>
    <div className="contacts-screen__next" data-visible={showNext} inert={!showNext} aria-hidden={!showNext}><button type="button" onClick={showVisit}>Как добраться <span aria-hidden="true">↓</span></button></div>
    </div>
    <ContactsVisit />
  </div>
}
