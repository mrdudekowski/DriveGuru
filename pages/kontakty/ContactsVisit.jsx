import React from 'react'
import { office, autodrome } from '../../src/content/locations'

export default function ContactsVisit() {
  return <section className="contacts-visit site-container" id="adresa" aria-labelledby="visit-title" tabIndex={-1}>
    <header className="contacts-visit__heading">
      <div className="contacts-visit__address"><h2 id="visit-title">Класс <span>в центре.</span></h2><p><strong>{office.address}</strong> · {office.details}</p></div>
      <nav className="contacts-visit__maps" aria-label="Построить маршрут">
        <a href={office.mapUrl} target="_blank" rel="noopener noreferrer" aria-label="Открыть в 2ГИС"><img src="/assets/images/2gis.webp" alt="2ГИС" loading="lazy" decoding="async" /></a>
        <a href={office.yandexMapUrl} target="_blank" rel="noopener noreferrer" aria-label="Открыть в Яндекс Картах"><img src="/assets/images/yandex.webp" alt="Яндекс Карты" loading="lazy" decoding="async" /></a>
      </nav>
    </header>
    <div className="contacts-autodrome" id="autodrome" tabIndex={-1}>
      <h3>{autodrome.title}</h3>
      <p><strong>{autodrome.address}</strong> · Первое вождение проходит здесь, на закрытой площадке. Время и место встречи уточни у инструктора.</p>
    </div>
    <div className="contacts-bento">
      <figure className="contacts-bento__hero contacts-bento__photo">
        <img src={office.photo} alt={office.alt} loading="lazy" decoding="async" />
      </figure>
      <figure className="contacts-bento__class contacts-bento__photo">
        <img src="/assets/images/klass-2.webp" alt="Учебный класс на Алеутской" loading="lazy" decoding="async" />
      </figure>
      <figure className="contacts-bento__coffee contacts-bento__photo">
        <img src="/assets/images/kofe.webp" alt="Кофе в автошколе Драйв Гуру" loading="lazy" decoding="async" />
      </figure>
    </div>
    </section>
}
