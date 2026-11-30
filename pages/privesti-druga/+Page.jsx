import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import { friendReferral } from '../../src/content/offers'
import { contactLinks } from '../../src/data/contacts'
import '../offers/offers.css'

export default function Page() {
  useConfig()({ title: 'Приведи друга: условия бонуса | Драйв Гуру' })
  return <div className="offer-page">
    <header className="offer-hero site-container">
      <div><p className="offer-eyebrow">Бонус нашим ученикам</p><h1>{friendReferral.title}.</h1><p className="offer-lead">Учишься у нас и советуешь школу другу? Вот как получить бонус за рекомендацию.</p></div>
      <figure><img src="/images/locations/klass-2.webp" alt="Учебный класс Драйв Гуру" width="900" height="675" decoding="async" /><figcaption>Познакомиться со школой можно до записи на обучение.</figcaption></figure>
    </header>
    <section className="offer-editorial site-container section" aria-labelledby="referral-conditions">
      <div><p className="offer-eyebrow">Кому положен бонус</p><h2 id="referral-conditions">За рекомендацию,<br />после договора.</h2></div>
      <div className="offer-copy"><p>{friendReferral.eligibility}</p><ul className="offer-rules">{friendReferral.rules.map(rule => <li key={rule}>{rule}</li>)}</ul></div>
    </section>
    <section className="offer-rewards" aria-labelledby="referral-choice"><div className="site-container"><p className="offer-eyebrow">На твой выбор</p><h2 id="referral-choice">Какой бонус удобнее?</h2><dl>{friendReferral.rewardOptions.map(reward => <div key={reward.id}><dt>{reward.amount ? new Intl.NumberFormat('ru-RU', { style: 'currency', currency: reward.currency, maximumFractionDigits: 0 }).format(reward.amount) : `${reward.durationMinutes} минут`}</dt><dd>{reward.description}</dd></div>)}</dl></div></section>
    <section className="offer-contact site-container section" aria-labelledby="referral-contact"><div><p className="offer-eyebrow">Связаться со школой</p><h2 id="referral-contact">Расскажи<br />администратору.</h2></div><div className="offer-copy"><p>Хочешь уточнить, как оформить рекомендацию и получить выбранный бонус? Напиши нам.</p><a className="button-primary" href={contactLinks.telegram.href}>Спросить о бонусе в Telegram</a><a href="/obuchenie/">Показать другу, как проходит обучение</a></div></section>
  </div>
}
