import React from 'react'
import { useConfig } from 'vike-react/useConfig'

// Static hosts do not execute the Vike redirect guard.
export default function Page() {
  useConfig()({ title: 'Стоимость обучения в Драйв Гуру' })
  return <div className="section site-container">
    <h1>Стоимость обучения</h1>
    <a className="button-primary" href="/stoimost/#ceny">Посмотреть цены</a>
  </div>
}
