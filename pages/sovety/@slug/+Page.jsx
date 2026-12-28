import React from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import { useConfig } from 'vike-react/useConfig'
import { adviceArticles } from '../../../src/content/advice'
import AdviceActions from '../AdviceActions'
import AdviceList from '../AdviceList'
import '../advice.css'

export default function Page() {
  const { routeParams } = usePageContext()
  const article = adviceArticles.find(item => item.slug === routeParams.slug)
  useConfig()({ title: article ? `${article.title} | Советы Драйв Гуру` : 'Статья не найдена | Драйв Гуру' })
  if (!article) return <div className="advice-page site-container"><h1>Статья не найдена</h1><p><a href="/sovety/">Перейти ко всем советам</a></p></div>

  return <div className="advice-page site-container">
    <nav className="advice-breadcrumbs" aria-label="Хлебные крошки"><ol><li><a href="/">Главная</a></li><li><a href="/sovety/">Советы</a></li><li aria-current="page">{article.title}</li></ol></nav>
    <article className="advice-article"><header><p className="advice-eyebrow">Перед выбором автошколы</p><h1>{article.title}</h1><p className="advice-article__intro">{article.excerpt}</p></header><div className="advice-article__body">{article.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div><AdviceActions article={article} /></article>
    <aside className="advice-related" aria-labelledby="advice-related-title"><div><p className="advice-eyebrow">Ещё по теме</p><h2 id="advice-related-title">Перед<br />записью.</h2><a href="/sovety/">Все советы</a></div><AdviceList articles={adviceArticles.filter(item => item.slug !== article.slug)} /></aside>
    <div className="advice-contact"><p>Есть вопрос об обучении в Драйв Гуру?</p><a href="/kontakty/">Связаться со школой <span aria-hidden="true">↗</span></a></div>
  </div>
}
