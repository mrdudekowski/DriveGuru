import React, { useEffect, useRef, useState } from 'react'
import { useConfig } from 'vike-react/useConfig'
import { canSubmitLead } from '../../src/features/lead/availability'
import LeadForm from '../../src/features/lead/LeadForm'
import { resolveGiftLeadContext } from '../../src/features/lead/leadContext'
import { giftCertificates, giftCertificateFaq } from '../../src/content/giftCertificates'
import './podarki.css'

export default function Page() {
  useConfig()({ title: 'Подарочные сертификаты автошколы «Драйв Гуру»' })
  const [selected, setSelected] = useState(null)
  const [pending, setPending] = useState(false)
  const request = useRef(null)
  const [selectionCount, setSelectionCount] = useState(0)
  useEffect(() => {
    if (!selectionCount) return
    const heading = request.current?.querySelector('.lead-form__title')
    heading?.scrollIntoView?.({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    heading?.focus({ preventScroll: true })
  }, [selectionCount])
  function selectOffer(offer) {
    if (pending) return
    setSelected(offer)
    setSelectionCount(count => count + 1)
  }
  return <div className="gift-page">
    <section className="gift-hero site-container">
      <div className="gift-hero__grid">
        <div>
          <p className="gift-eyebrow">Подарки</p>
          <h1>Подарочный сертификат на вождение</h1>
          <p>Курс на права, занятия с инструктором или подарок на любую сумму.</p>
          <a className="btn btn-primary" href="#vybor">Выбрать сертификат <span aria-hidden="true">↓</span></a>
        </div>
        <div className="gift-hero__art">
          <img src="/images/brand/gift-certificate.svg" width="1000" height="480" fetchPriority="high" alt="Образец чёрного подарочного сертификата Драйв Гуру с полями для номера и суммы" />
        </div>
      </div>
    </section>
    <section className="gift-choices site-container" id="vybor" aria-labelledby="gift-choices-title"><div className="gift-section-heading"><p className="gift-eyebrow">Подарок с пользой</p><h2 id="gift-choices-title">Что подарить?</h2><p>Все сертификаты действуют 12 месяцев со дня покупки.</p></div><div className="gift-card-grid">{giftCertificates.map((offer, index) => <article className="gift-card" key={offer.id}><p className="gift-card__eyebrow">0{index + 1} / {offer.eyebrow}</p><h3>{offer.title}</h3><p>{offer.description}</p><ul>{offer.details.map(detail => <li key={detail}>{detail}</li>)}</ul><p className="gift-card__price">{offer.price}</p><button className="btn btn-primary" type="button" disabled={pending} onClick={() => selectOffer(offer)}>{canSubmitLead ? 'Оставить заявку' : 'Выбрать сертификат'} <span aria-hidden="true">→</span></button></article>)}</div></section>
    <section className="gift-delivery"><div className="site-container gift-delivery__grid"><div><p className="gift-eyebrow">Бумажный или электронный</p><h2>Как вручить подарок?</h2></div><div><p>В офисе можно забрать карточку в конверте. Если вы в разных городах, отправь электронный сертификат с пожеланием в WhatsApp или Telegram.</p><p>Выбери сертификат и свяжись с администратором для оформления. Можно также приехать в офис. Оплата наличными или на счёт школы.</p><address>Владивосток, ул. Алеутская, 11, каб. 704а<br /><a href="tel:+79520823929">+7 (952) 082-39-29</a></address></div></div></section>
    <section className="gift-faq site-container" aria-labelledby="gift-faq-title">
      <div className="gift-section-heading">
        <p className="gift-eyebrow">Поможем разобраться</p>
        <h2 id="gift-faq-title">Вопросы о подарке</h2>
      </div>
      <div className="gift-faq__list">
        {giftCertificateFaq.map(([question, answer]) => (
          <details className="gift-faq__item" name="gift-faq" key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
    <section ref={request} className="gift-request site-container" id="gift-request" aria-label="Заявка на подарочный сертификат"><LeadForm source="gift-certificate" context={resolveGiftLeadContext(selected)} onPendingChange={setPending} headingLevel={2} /></section>
  </div>
}
