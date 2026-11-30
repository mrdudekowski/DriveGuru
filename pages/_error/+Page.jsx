import React from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import { useConfig } from 'vike-react/useConfig'
import './error.css'

export default function Page() {
  const { is404 } = usePageContext()
  useConfig()({ title: is404 ? 'Страница не найдена | Драйв Гуру' : 'Не удалось открыть страницу | Драйв Гуру' })
  return <div className="error-page site-container section"><p className="error-page__status">{is404 ? '404' : 'Ошибка загрузки'}</p><h1>{is404 ? 'Страница не найдена.' : 'Не удалось открыть страницу.'}</h1><p>{is404 ? 'Возможно, адрес изменился или в ссылке опечатка. Можно вернуться к советам или начать с главной страницы.' : 'Попробуй обновить страницу. Если ошибка повторится, свяжись со школой.'}</p><nav aria-label="Куда перейти"><a className="button-primary" href={is404 ? '/sovety/' : '/kontakty/'}>{is404 ? 'Все советы' : 'Связаться со школой'}</a><a href="/">На главную</a></nav></div>
}
