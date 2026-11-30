import React from 'react'
import './HomeHero.css'

export default function HomeHero({ imageSrc, locationLabel, heading, supportingCopy, primaryHref, secondaryHref }) {
  return <section className="home-hero" data-home-surface="dark" aria-labelledby="home-title">
    <img className="home-hero__image" src={imageSrc} alt="" width="1916" height="821" fetchPriority="high" decoding="async" />
    <div className="site-container home-hero__inner">
      <p className="home-hero__location"><span aria-hidden="true" />{locationLabel}</p>
      <h1 id="home-title">{heading}</h1>
      <p className="home-hero__intro">{supportingCopy}</p>
      <div className="home-hero__actions">
        <a className="button-primary" href={primaryHref}>Рассчитать стоимость <span aria-hidden="true">↗</span></a>
        <a className="home-text-link" href={secondaryHref}>Как проходит обучение <span aria-hidden="true">↓</span></a>
      </div>
      <div className="home-hero__foot"><span>Драйв Гуру / Владивосток</span><span>Твой город. Твой будущий маршрут.</span></div>
    </div>
  </section>
}
