import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import CostQuiz from '../../src/features/quiz/CostQuiz'

export default function Page() {
  useConfig()({ title: 'Рассчитать стоимость обучения в Драйв Гуру | Владивосток' })
  return <div className="quiz-page site-container">
    <header className="quiz-page__intro"><p>Категория B · Владивосток</p><h1>Сколько стоит<br />твой первый шаг?</h1><div>Ответь на 3 вопроса. Покажем подходящий пакет, стоимость и условия оплаты. После расчёта можно связаться со школой.</div></header>
    <CostQuiz />
    <noscript><p className="quiz-page__noscript">Для расчёта включи JavaScript или <a href="/stoimost/">посмотри все цены и условия</a>.</p></noscript>
    <p className="quiz-page__footer">Хочешь сначала разобраться в обучении? <a href="/obuchenie/">Посмотри, как проходят занятия.</a></p>
  </div>
}
