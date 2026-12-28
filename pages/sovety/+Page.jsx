import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import { adviceArticles } from '../../src/content/advice'
import AdviceActions from './AdviceActions'
import AdviceList from './AdviceList'
import SourceSection from '../../src/components/SourceSection'
import sovety from '../../src/content/source-sections/sovety.html?raw'
import './advice.css'

export default function Page() {
  useConfig()({ title: 'Советы перед выбором автошколы | Драйв Гуру' })
  return <div className="advice-page site-container">
    <header className="advice-intro"><p className="advice-eyebrow">До первого занятия</p><h1>Сначала<br />разберись.</h1><p>Как выбрать школу и инструктора, о чём спросить до оплаты. Пригодится, даже если будешь учиться в другом месте.</p></header>
    <div className="advice-index"><figure><img src="/images/hero/hero-v3.webp" alt="Ученица и инструктор в учебном автомобиле Драйв Гуру" width="1600" height="1000" decoding="async" /></figure><section aria-labelledby="advice-topics"><h2 id="advice-topics" className="advice-eyebrow">С чего начать</h2><AdviceList articles={adviceArticles} /></section></div>
    <section className="advice-expanded" aria-labelledby="advice-expanded-title">
      <header className="advice-expanded__header"><p className="advice-eyebrow">Коротко и по делу</p><h2 id="advice-expanded-title">Разберём каждый шаг.</h2></header>
      <div className="advice-expanded__articles">{adviceArticles.map((article, index) => <article className="advice-expanded__article" id={article.slug} key={article.slug}>
        <span className="advice-expanded__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <div className="advice-expanded__content"><p className="advice-eyebrow">Перед выбором автошколы</p><h3>{article.title}</h3><p className="advice-expanded__intro">{article.excerpt}</p><div className="advice-expanded__body">{article.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div><AdviceActions article={article} /></div>
      </article>)}</div>
    </section>
    <div className="advice-source-tips"><SourceSection html={sovety} /></div>
    <aside className="advice-visit"><h2>Можно прийти<br />с вопросами.</h2><div><p>Загляни в офис, посмотри класс и познакомься с командой перед записью.</p><a className="button-primary" href="/kontakty/#adresa">Как нас найти</a></div></aside>
  </div>
}
