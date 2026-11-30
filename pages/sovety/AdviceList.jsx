import React from 'react'

export default function AdviceList({ articles }) {
  return <ol className="advice-list">{articles.map((article, index) => <li key={article.slug}><span className="advice-list__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><h3><a href={`/sovety/#${article.slug}`}>{article.title}</a></h3><p>{article.excerpt}</p></div><span className="advice-list__arrow" aria-hidden="true">↓</span></li>)}</ol>
}
