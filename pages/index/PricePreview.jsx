import React from 'react'
import SectionHeading from '../../src/components/SectionHeading'
import { categoryBPrices, commonInclusions, paymentPlan } from '../../src/content/prices'

const formatPrice = amount => `${new Intl.NumberFormat('ru-RU').format(amount)} ₽`
const transmissionLabels = { automatic: 'Автомат', manual: 'Механика' }

export default function PricePreview() {
  const starter = categoryBPrices.find(price => price.id === 'start')
  const beginnerPrices = categoryBPrices.filter(price => price.id !== 'start')

  return <section className="section home-prices" data-home-surface="light" aria-labelledby="price-preview-title">
    <div className="site-container">
      <div className="home-section-top">
        <SectionHeading eyebrow="02 / Стоимость обучения" title="Начать с понятной цены." id="price-preview-title" />
        <a className="home-text-link" href="/stoimost/">Все пакеты и условия <span aria-hidden="true">↗</span></a>
      </div>
      <div className="home-price-comparison">
        <div className="home-price-comparison__intro"><h3>Категория B<br />с нуля</h3><p>Для тех, кто садится за руль впервые.</p></div>
        {beginnerPrices.map(price => <article className={`home-price-option home-price-option--${price.id}`} key={price.id} aria-label={`${price.title}, ${transmissionLabels[price.id]}`}>
          <h3>{transmissionLabels[price.id]}</h3>
          <p className="home-price-option__amount">{formatPrice(price.amount)}</p>
          {price.practiceHours !== null && <p>{price.practiceHours} часов практики</p>}
          <p className="home-price-option__schedule">Гибкий график и приоритетная запись к инструктору</p>
          <a className="home-text-link" href="/stoimost/#ceny">Посмотреть пакет <span aria-hidden="true">↗</span></a>
        </article>)}
      </div>
      <div className="home-price-details">
        <div><p className="home-eyebrow">В каждом пакете</p><ul>{commonInclusions.map(inclusion => <li key={inclusion}>{inclusion}</li>)}</ul></div>
        <div className="home-price-details__payment"><p className="home-eyebrow">Можно платить частями</p><p>{paymentPlan.description}</p><a className="home-text-link" href="/stoimost/">Подробнее об оплате <span aria-hidden="true">↗</span></a></div>
      </div>
      <div className="home-starter"><div><h3>{starter.title}</h3><p>{starter.audience}. Автомат или механика.</p></div><p className="home-starter__amount">{formatPrice(starter.amount)}</p><a className="home-text-link" href="/stoimost/">Что входит <span aria-hidden="true">↗</span></a></div>
    </div>
  </section>
}
