import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import { guruChudes } from '../../src/content/offers'
import { contactLinks } from '../../src/data/contacts'
import '../offers/offers.css'

export default function Page() {
  useConfig()({ title: 'Гуру Чудес: уточнить условия | Драйв Гуру' })
  return <div className="offer-page">
    <header className="offer-hero offer-hero--status site-container"><div><p className="offer-eyebrow">Информация о программе</p><h1>{guruChudes.title}.</h1><p className="offer-lead">Актуальные условия программы уточняются.</p><p>Свяжись с администратором: он расскажет о текущем статусе программы.</p><a className="button-primary" href={contactLinks.telegram.href}>Уточнить статус в Telegram</a><a href="/kontakty/">Все способы связи со школой</a></div><figure><img src="/images/locations/ofis-1.webp" alt="Офис автошколы Драйв Гуру" width="1500" height="937" decoding="async" /><figcaption>Можно обсудить вопросы со школой в офисе.</figcaption></figure></header>
    <section className="offer-status-links site-container" aria-label="Информация для будущих учеников"><a href="/stoimost/">Стоимость обучения <span aria-hidden="true">↗</span></a><a href="/obuchenie/">Как проходят занятия <span aria-hidden="true">↗</span></a></section>
  </div>
}
