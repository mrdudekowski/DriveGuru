import React from 'react'
import RouteLine from '../../src/components/RouteLine'
import SectionHeading from '../../src/components/SectionHeading'
import { courseStages } from './homeContent'
import { brand } from '../../src/content/brand'

export default function LearningRoute() {
  return <section className="section home-learning site-container" data-home-surface="light" id="learning-route" aria-labelledby="learning-title">
    <div className="home-section-top">
      <SectionHeading eyebrow="01 / От первого вопроса до экзамена" title="У каждого был первый поворот." id="learning-title"><p>{brand.approach}</p></SectionHeading>
      <a className="home-text-link" href="/obuchenie/">Всё об обучении <span aria-hidden="true">↗</span></a>
    </div>
    <RouteLine steps={courseStages} className="home-learning__route" />
    <figure className="home-lesson-photo">
      <img src="/images/hero/hero-v3.webp" width="1600" height="1000" alt="Инструктор и ученица автошколы Драйв Гуру в автомобиле" loading="lazy" decoding="async" />
      <figcaption><span>На занятиях в Драйв Гуру</span><span>Разбираем вопросы. Пробуем за рулём.</span></figcaption>
    </figure>
  </section>
}
