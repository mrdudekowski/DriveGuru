import React from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import { useConfig } from 'vike-react/useConfig'
import './error.css'

export default function Page() {
  const { is404 } = usePageContext()
  useConfig()({ title: is404 ? 'Страница не найдена | Драйв Гуру' : 'Не удалось открыть страницу | Драйв Гуру' })
  return <div className="error-page site-container section"><p className="error-page__status">{is404 ? '404' : 'Ошибка загрузки'}</p><h1>{is404 ? 'Страница не найдена.' : 'Не удалось открыть страницу.'}</h1><p>{is404 ? 'Возможно, адрес изменился или в ссылке опечатка. Перейди на главную или посмотри стоимость обучения.' : 'Попробуй обновить страницу. Если ошибка повторится, свяжись со школой.'}</p><nav aria-label="Куда перейти"><a className="button-primary" href="/">На главную</a><a href={is404 ? '/stoimost/#ceny' : '/kontakty/'}>{is404 ? 'Посмотреть цены' : 'Связаться со школой'}</a></nav></div>
}
