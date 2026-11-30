import React from 'react'
import { brand } from '../../src/content/brand'
import { autodrome } from '../../src/content/locations'
import { reviewEvidence } from './homeContent'

export default function TrustStrip() {
  return <section className="home-trust site-container" data-home-surface="dark" aria-label="О школе в фактах">
    <a className="home-trust__rating" href={reviewEvidence.sourceUrl}><strong>{reviewEvidence.rating}<span aria-hidden="true">★</span></strong><span>Рейтинг на {reviewEvidence.provider}</span></a>
    <div><p>Официальная лицензия</p><a href="/o-shkole/">№ {brand.license.number}</a></div>
    <div><p>{autodrome.title}</p><span>{autodrome.address}</span></div>
    <div><p>Опыт основателя</p><span>Обучает вождению с 2014 года</span></div>
  </section>
}
