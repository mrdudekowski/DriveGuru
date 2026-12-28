import React, { useEffect, useRef, useState } from 'react'
import { useConfig } from 'vike-react/useConfig'
import { friendReferral } from '../../src/content/offers'
import { contactLinks } from '../../src/data/contacts'
import { canonicalUrl } from '../../src/data/site'
import { ContactIcon } from '../../src/components/FloatingContactActions'
import './ReferralPage.css'

const coursePath = '/obuchenie/?from=friend'
const courseUrl = canonicalUrl(coursePath)
const invitation = 'Я учусь в Драйв Гуру. Посмотри, как проходят занятия. Если решишь записаться, назови моё имя администратору при оформлении договора.'

export function CourseLink() {
  const [nativeShare, setNativeShare] = useState(false)
  const [copied, setCopied] = useState('')
  const [manual, setManual] = useState('')
  const field = useRef(null)
  const timeout = useRef(null)

  useEffect(() => {
    setNativeShare(typeof navigator.share === 'function')
    return () => clearTimeout(timeout.current)
  }, [])

  useEffect(() => {
    if (!manual) return
    field.current.focus({ preventScroll: true })
    field.current.select()
    field.current.scrollIntoView?.({ block: 'center', behavior: 'instant' })
  }, [manual])

  async function copy(message = false) {
    const text = message ? invitation + ' ' + courseUrl : courseUrl
    setManual('')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(message ? 'Текст скопирован' : 'Ссылка скопирована')
      clearTimeout(timeout.current)
      timeout.current = setTimeout(() => setCopied(''), 2500)
    } catch {
      setCopied('')
      setManual(text)
    }
  }

  async function share() {
    if (!nativeShare) return copy(true)
    setManual('')
    setCopied('')
    try {
      await navigator.share({ title: 'Обучение в Драйв Гуру', text: invitation, url: courseUrl })
    } catch (error) {
      if (error.name !== 'AbortError') {
        setNativeShare(false)
        setManual(invitation + ' ' + courseUrl)
      }
    }
  }

  return <div className="referral-actions">
    <div className="referral-buttons">
      <button type="button" className="button-primary" aria-label={nativeShare ? 'Поделиться с другом' : 'Копировать приглашение'} onClick={share}>
        <span role="status">{copied || (nativeShare ? 'Поделиться с другом' : 'Копировать приглашение')}</span>
      </button>
      <button type="button" className="referral-copy" aria-label="Скопировать ссылку" title="Скопировать ссылку" onClick={() => copy()}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="3" />
          <path d="M15 5V4a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2h1" />
        </svg>
        <span>Скопировать ссылку</span>
      </button>
    </div>
    {manual && <label>Скопируй вручную
      <textarea ref={field} readOnly rows={manual === courseUrl ? 2 : 7} value={manual} onFocus={event => event.target.select()} />
    </label>}
  </div>
}

export default function Page() {
  useConfig()({ title: 'Приведи друга и выбери бонус | Драйв Гуру' })
  const money = friendReferral.rewardOptions.find(option => option.id === 'money')
  const lesson = friendReferral.rewardOptions.find(option => option.id === 'lesson')
  const duration = lesson.durationMinutes === 60 ? '1 час' : lesson.durationMinutes + ' мин'
  const amount = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: money.currency, maximumFractionDigits: 0 }).format(money.amount)

  return <div className="referral-page">
    <header className="referral-hero">
      <img src="/assets/images/generated/referral/referral-waterfront-side-motion.webp" alt="" fetchPriority="high" />
      <div className="site-container">
        <p className="referral-kicker">Бонус нашим ученикам</p>
        <h1>{friendReferral.title}</h1>
        <p className="referral-lead">Друг называет твоё имя при заключении договора. За каждого друга — один бонус.</p>
        <div className="referral-options">
          <p><strong>{amount}</strong>Деньгами или в счёт занятий</p>
          <span>или</span>
          <p><strong>{duration} вождения</strong>С инструктором бесплатно</p>
        </div>
        <CourseLink />
      </div>
    </header>
    <section className="referral-steps site-container" aria-labelledby="referral-conditions">
      <h2 id="referral-conditions">Как получить бонус</h2>
      <ol>
        <li><h3>Пригласи друга</h3><p>Отправь ему приглашение со ссылкой на <a href={coursePath}>страницу обучения</a>.</p></li>
        <li><h3>Друг оформляет договор</h3><p>Пусть скажет администратору, кто порекомендовал школу.</p></li>
        <li><h3>Выбери бонус</h3><p>После подписания договора сообщи администратору, какой бонус выбираешь.</p></li>
      </ol>
      <a className="referral-question" href={contactLinks.telegram.href}><ContactIcon name="telegram" />Спросить о бонусе в Telegram</a>
    </section>
  </div>
}
