import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import { instructors, administrators } from '../../src/content/instructors'
import { brand } from '../../src/content/brand'
import './instructors.css'

function Portrait({ person, eager = false }) {
  return <img src={person.portrait} alt={person.alt} width={person.width} height={person.height} loading={eager ? 'eager' : 'lazy'} decoding="async" />
}

export default function Page() {
  useConfig()({ title: 'Инструкторы и команда Драйв Гуру | Владивосток' })
  return <div className="team-page">
    <header className="team-intro site-container">
      <p className="team-eyebrow">Команда · {brand.city}</p>
      <h1>Люди, с которыми<br /><span>ты сядешь за руль.</span></h1>
      <div className="team-intro__bottom"><p>{brand.approach}</p><a href="/obuchenie/">Как проходят занятия</a></div>
    </header>
    <section className="team-portraits site-container" aria-label="Инструкторы по вождению">
      {instructors.map((person, index) => <article className={`team-person team-person--${index % 2 ? 'right' : 'left'}`} key={person.id} aria-labelledby={`person-${person.id}`}>
        <figure><Portrait person={person} eager={index === 0} /></figure>
        <div className="team-person__copy"><p className="team-eyebrow"><span aria-hidden="true">{String(index + 1).padStart(2, '0')} / </span>{person.role}</p><h2 id={`person-${person.id}`}>{person.name}</h2><p>{person.biography}</p></div>
      </article>)}
    </section>
    <section className="team-support section" aria-label="Администратор школы"><div className="site-container">
      {administrators.map(person => <article className="team-support__person" key={person.id} aria-labelledby={`person-${person.id}`}><div><p className="team-eyebrow">Поможет с расписанием</p><h2 id={`person-${person.id}`}>{person.name}</h2><p className="team-support__role">{person.role}</p><p>{person.biography}</p><a className="button-primary" href="/kontakty/">Связаться со школой</a></div><figure><Portrait person={person} /></figure></article>)}
    </div></section>
    <section className="team-next section site-container"><p className="team-eyebrow">До первого занятия</p><h2>Можно сначала<br />познакомиться.</h2><p>Приезжай в офис: покажем класс и ответим на вопросы об обучении.</p><div><a className="button-primary" href="/kontakty/">Адрес и часы работы</a><a href="/o-shkole/">Кто основал школу</a></div></section>
  </div>
}
