import React from 'react'
import { contactLinks } from '../../src/data/contacts'
import { office } from '../../src/content/locations'

export default function FinalCTA() {
  return <section className="home-final" data-home-surface="dark" aria-labelledby="final-title"><div className="site-container">
    <p className="home-eyebrow">Следующий поворот — твой</p>
    <h2 id="final-title">Начнём с твоих<br />вопросов?</h2>
    <div className="home-final__bottom"><div><p>Ответь на три вопроса, чтобы подобрать пакет и узнать стоимость обучения.</p><a className="button-primary" href="/rasschet/">Рассчитать стоимость <span aria-hidden="true">↗</span></a></div><div className="home-final__contacts"><p>Или напиши нам напрямую</p><div><a href={contactLinks.telegram.href}>Telegram</a><a href={contactLinks.whatsapp.href}>WhatsApp</a><a href={contactLinks.phone.href}>{contactLinks.phone.label}</a></div><a href="/kontakty/">Зайти в гости: {office.address}</a></div></div>
  </div></section>
}
