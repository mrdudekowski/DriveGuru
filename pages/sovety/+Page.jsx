import React, { useEffect, useRef, useState } from 'react'
import { useConfig } from 'vike-react/useConfig'
import { questions } from './questions'
import './advice.css'
import './exam.css'

const topics = questions.filter((item, index) => item.slug !== questions[index - 1]?.slug)

function Exam() {
  const [index, setIndex] = useState(0)
  const rail = useRef(null)
  const drag = useRef(null)
  const railWidth = useRef(0)
  const current = questions[index]

  function goTo(next, instant = false) {
    const track = rail.current
    const slide = track.children[next]
    if (!slide) return
    const left = slide.offsetLeft - track.firstElementChild.offsetLeft
    track.scrollTo({ left, behavior: instant ? 'instant' : 'auto' })
  }

  useEffect(() => {
    railWidth.current = rail.current.clientWidth
    function followHash() {
      const next = questions.findIndex(item => item.slug === window.location.hash.slice(1))
      if (next >= 0) goTo(next, true)
    }
    followHash()
    window.addEventListener('hashchange', followHash)
    return () => window.removeEventListener('hashchange', followHash)
  }, [])

  useEffect(() => {
    function restoreSlide() {
      const width = rail.current.clientWidth
      if (width === railWidth.current) return
      railWidth.current = width
      goTo(index, true)
    }
    window.addEventListener('resize', restoreSlide)
    return () => window.removeEventListener('resize', restoreSlide)
  }, [index])

  function syncSlide(event) {
    const track = event.currentTarget
    if (track.clientWidth !== railWidth.current) return
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft
    const next = Math.round(track.scrollLeft / step)
    if (questions[next]) setIndex(next)
  }

  // Touch and trackpads use native scrolling. Add grab-to-scroll for a mouse.
  function startDrag(event) {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a')) return
    drag.current = { x: event.clientX, left: rail.current.scrollLeft, index }
  }

  function moveDrag(event) {
    const start = drag.current
    if (!start || !(event.buttons & 1)) return
    const distance = start.x - event.clientX
    const track = rail.current
    if (!track.hasPointerCapture(event.pointerId)) {
      if (Math.abs(distance) < 6) return
      track.setPointerCapture(event.pointerId)
      track.dataset.dragging = ''
    }
    track.scrollLeft = start.left + distance
  }

  function endDrag(event) {
    const start = drag.current
    drag.current = null
    const track = rail.current
    if (!start || !track.hasAttribute('data-dragging')) return
    delete track.dataset.dragging
    const distance = start.x - event.clientX
    const delta = Math.abs(distance) > 40 ? Math.sign(distance) : 0
    goTo(Math.max(0, Math.min(questions.length - 1, start.index + delta)))
  }

  return <section className="exam" aria-label="Вопросы автошколе" aria-roledescription="карусель" onKeyDown={event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      const next = index + (event.key === 'ArrowRight' ? 1 : -1)
      if (!questions[next]) return
      goTo(next)
      event.currentTarget.querySelectorAll('.exam__dot')[next].focus({ preventScroll: true })
    }
  }}>
    <div className="exam__topics" role="group" aria-label="Темы">
      {topics.map(item => <button key={item.slug} id={item.slug} aria-pressed={current.slug === item.slug}
        onClick={() => goTo(questions.indexOf(item), true)}>{item.topic}</button>)}
    </div>
    <div className="exam__rail" ref={rail} onScroll={syncSlide}
      onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
      onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        {questions.map(({ question, hint, image, smallImage, position, link }, i) =>
          <article className="exam__ticket" key={question} aria-hidden={index !== i}
            onClick={() => { if (index !== i) goTo(i) }}>
            <div className="exam__photo">
              <img src={image} alt="" draggable="false" loading={i === 0 ? 'eager' : 'lazy'}
                srcSet={smallImage ? `${smallImage} 768w, ${image} 1536w` : undefined}
                sizes="(width < 55rem) 88vw, 40vw" style={{ objectPosition: position }} />
            </div>
            <div className="exam__text">
              <h2>{question}</h2>
              <p>{hint}</p>
              <a tabIndex={index === i ? 0 : -1} href={link[1]}>{link[0]} <span aria-hidden="true">↗</span></a>
            </div>
          </article>)}
    </div>
    <div className="exam__controls" role="group" aria-label="Переключение вопросов">
      <button className="exam__arrow" aria-label="Предыдущий вопрос" disabled={!index} onClick={() => goTo(index - 1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
      </button>
      {questions.map(({ question }, i) => <button className="exam__dot" key={question}
        aria-label={question} aria-pressed={index === i} onClick={() => goTo(i, Math.abs(index - i) > 1)} />)}
      <button className="exam__arrow" aria-label="Следующий вопрос" disabled={index === questions.length - 1} onClick={() => goTo(index + 1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
      </button>
      <span className="exam__sr" aria-live="polite" aria-atomic="true">{current.question}</span>
    </div>
  </section>
}

export default function Page() {
  useConfig()({ title: 'Как выбрать автошколу — 6 вопросов до оплаты | Драйв Гуру' })
  return <div className="advice-page site-container">
    <header className="exam-intro">
      <div><p className="advice-eyebrow">До первого занятия</p>
        <h1>Все начинается<br /> <span>с вопросов</span></h1>
      </div>
      <p>Вот что стоит спросить до оплаты курса. Пригодится, даже если пойдёшь не к нам.</p>
    </header>
    <Exam />
    <aside className="exam-visit">
      <div><h2>А теперь спроси у нас</h2><p>Приезжай знакомиться, задавай неудобные вопросы и посмотри, как всё устроено.</p></div>
      <div className="exam-visit__actions">
        <a className="btn" href="/kontakty/#request">Обсудить обучение →</a>
        <a className="btn btn-ghost" href="/kontakty/?service=trial-drive#request">Пробное вождение</a>
      </div>
    </aside>
  </div>
}
