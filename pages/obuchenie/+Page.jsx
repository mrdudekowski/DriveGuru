import React, { useEffect, useState } from 'react'
import { useConfig } from 'vike-react/useConfig'
import SourceSection from '../../src/components/SourceSection'
import etapy from '../../src/content/source-sections/etapy.html?raw'
import online from '../../src/content/source-sections/online.html?raw'
import { programs } from '../../src/content/prices'
import './training.css'
import '../index/OnlineStory.css'

export default function Page() {
  useConfig()({ title: 'Как проходит обучение' })
  const [invited, setInvited] = useState(false)
  useEffect(() => {
    setInvited(new URLSearchParams(window.location.search).get('from') === 'friend')
  }, [])
  const { automatic, manual, start } = programs
  return <div className="source-page training-page">
    {invited && <aside className="training-invitation">
      <div className="site-container">
        <strong>Тебя пригласил друг?</strong>
        При оформлении договора назови его имя администратору, чтобы друг получил бонус.
      </div>
    </aside>}
    <SourceSection html={etapy} headingPlan="training-lead" />
    <section className="training-exam" aria-labelledby="exam-title">
      <div className="site-container training-summary">
        <h2 id="exam-title">После практики — экзамен</h2>
        <p>На внутреннем экзамене по вождению директор школы Вячеслав проверит, готов ли ты к экзамену в ГАИ. Вместе разберёте, какие манёвры стоит повторить перед сдачей.</p>
      </div>
    </section>
    <SourceSection html={online} />
    <section className="site-container training-summary training-next" aria-labelledby="start-title">
      <h2 id="start-title">С чего начать?</h2>
      <div>
        <p>Выбери коробку и программу. С нуля у тебя будет {automatic.practiceHours} часов практики на автомате или {manual.practiceHours} на механике. Если уже учился в другой автошколе и водил, есть курс с {start.practiceHours} часами практики.</p>
        <p>Расскажи администратору, когда тебе удобно ездить. Вместе подберёте время вождения. Дату старта, срок курса и порядок записи на экзамен уточни до оформления договора.</p>
        <div className="training-actions">
          <a className="button-primary" href="/stoimost/#ceny">Сравнить программы</a>
          <a className="btn btn-ghost" href="/kontakty/?service=trial-drive#request">Пробное за 1 000 ₽</a>
        </div>
      </div>
    </section>
  </div>
}
