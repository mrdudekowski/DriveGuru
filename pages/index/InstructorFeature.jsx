import React from 'react'
import PhotoFeature from '../../src/components/PhotoFeature'
import SectionHeading from '../../src/components/SectionHeading'
import { founder, brand } from '../../src/content/brand'

export default function InstructorFeature() {
  return <section className="section site-container home-founder" data-home-surface="dark" aria-labelledby="founder-title">
    <PhotoFeature image={{ src: founder.portrait, alt: founder.alt, width: 1000, height: 1484 }} caption={`${founder.name} · ${founder.role}`} className="home-founder__feature">
      <SectionHeading eyebrow="03 / Кто будет рядом" title="Знакомься, Вячеслав." id="founder-title" />
      <p className="home-founder__lead">{brand.approach}</p>
      {founder.biography.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      <div className="home-founder__links"><a className="home-text-link" href="/instruktory/">Познакомиться с командой <span aria-hidden="true">↗</span></a><a href="/o-shkole/">История школы</a></div>
    </PhotoFeature>
    <div className="home-city-pair">
      <figure><img src="/images/hero/vladivostok-after-rain-street.webp" alt="" width="1672" height="941" loading="lazy" decoding="async" /><figcaption>Город после дождя · атмосферная иллюстрация</figcaption></figure>
      <figure><img src="/images/cars/prokat-1.webp" alt="Прокатный автомобиль Драйв Гуру, вид сзади" width="1200" height="750" loading="lazy" decoding="async" /><figcaption>Автомобиль Драйв Гуру · <a href="/prokat/">прокат для выпускников</a></figcaption></figure>
    </div>
  </section>
}
