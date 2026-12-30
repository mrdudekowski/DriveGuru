import React from 'react'

const actions = {
  'kak-vybrat-avtoshkolu': [
    ['Пробное вождение', '/kontakty/?service=trial-drive#request'],
    ['Документы школы', '/education/index.html'],
  ],
  'kak-vybrat-instruktora': [
    ['Познакомиться с инструкторами', '/#team'],
    ['Пробное вождение', '/kontakty/?service=trial-drive#request'],
  ],
  'chto-sprosit-do-oplaty': [
    ['Образец договора (PDF)', '/education/pdf/21.pdf'],
    ['Сравнить программы', '/stoimost/#ceny'],
  ],
}

export default function AdviceActions({ article }) {
  return <nav className="advice-actions" aria-label={article.title}>
    {actions[article.slug]?.map(([label, href]) => <a key={href} href={href}>{label} <span aria-hidden="true">↗</span></a>)}
  </nav>
}
