import React, { useEffect, useId, useRef, useState } from 'react'
import { contactLinks, privacyPolicy } from '../../data/contacts'
import { leadErrorMessage, markLeadGoal, submitLead, trackLeadChannel } from '../../services/leadSubmission'
import { validateLead } from './validation'
import SubmissionStatus from './SubmissionStatus'
import './LeadForm.css'

const isGithubPages = import.meta.env.BASE_URL === '/DriveGuru/'

function createMessengerMessage(values, leadData) {
  const lines = ['Здравствуйте! Хочу узнать про обучение.', `Меня зовут ${values.name.trim()}.`]
  if (leadData.goal) lines.push(`Главное для меня: ${leadData.goal.toLowerCase()}.`)
  if (leadData.box) lines.push(`Коробка: ${leadData.box.trim()}.`)
  if (leadData.exp) lines.push(`Обучение: ${leadData.exp.startsWith('Нет') ? 'нужна полная программа' : 'уже учился(ась) в другой автошколе и есть опыт вождения'}.`)
  if (leadData.price) lines.push(`Расчёт на сайте: ${leadData.price}.`)
  if (leadData.group) lines.push(`Хочу в группу со стартом ${leadData.group}. Подскажите, пожалуйста, что нужно для записи!`)
  else lines.push('Подскажите, пожалуйста, по ближайшему потоку!')
  return lines.join('\n')
}

export default function LeadForm({ source, leadData = {}, onSuccess, onNavigate, headingLevel = 3 }) {
  const id = useId()
  const form = useRef(null)
  const sending = useRef(false)
  const [ready, setReady] = useState(false)
  const [values, setValues] = useState({ name: '', phone: '', consent: false })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [successMode, setSuccessMode] = useState('form')
  const [message, setMessage] = useState('')

  useEffect(() => { setReady(true) }, [])

  function update(field, value) {
    setValues(previous => ({ ...previous, [field]: value }))
    setErrors(previous => ({ ...previous, [field]: undefined }))
    if (status !== 'pending') setStatus('idle')
  }

  function makePayload(channel) {
    return {
      name: values.name.trim(), phone: values.phone.trim(),
      goal: leadData.goal || '', box: leadData.box || '', exp: leadData.exp || '',
      price: leadData.price || '', group: leadData.group || '',
      channel: `${channel}${leadData.group ? ` · группа ${leadData.group}` : ''}`,
      consent: values.consent ? 'да' : 'нет', website: '',
    }
  }

  function validate() {
    const nextErrors = validateLead(values)
    setErrors(nextErrors)
    const firstError = Object.keys(nextErrors)[0]
    if (firstError) form.current?.elements.namedItem(firstError)?.focus()
    return Object.keys(nextErrors).length === 0
  }

  async function accepted(payload, goalChannel) {
    const result = await submitLead(payload)
    if (result.shouldTrack) {
      trackLeadChannel(goalChannel)
      markLeadGoal(result.request_id)
    }
    return result
  }

  async function submit(event) {
    event.preventDefault()
    if (sending.current || status === 'success' || !validate()) return
    sending.current = true
    setStatus('pending')
    try {
      if (isGithubPages) {
        setMessage('На GitHub Pages форма не может отправить заявку. Напиши нам в Telegram или WhatsApp по ссылкам ниже.')
        setStatus('error')
        return
      }
      await accepted(makePayload('форма на сайте'), 'форма')
      setSuccessMode('form')
      setStatus('success')
      onSuccess?.()
    } catch (error) {
      setMessage(leadErrorMessage(error))
      setStatus('error')
    } finally {
      sending.current = false
    }
  }

  async function submitToMessenger(event, channel) {
    event.preventDefault()
    if (sending.current || status === 'success' || !validate()) return
    sending.current = true
    setStatus('pending')
    try {
      await accepted(makePayload(channel === 'telegram' ? 'ушёл в Telegram' : 'ушёл в WhatsApp'), channel)
      setSuccessMode('messenger')
      setStatus('success')
      onSuccess?.()
      const text = createMessengerMessage(values, leadData)
      if (channel === 'whatsapp') {
        (onNavigate || (url => window.location.assign(url)))(`${contactLinks.whatsapp.href}?text=${encodeURIComponent(text)}`)
      } else {
        try { await navigator.clipboard?.writeText(text) } catch { /* user can still compose the message */ }
        (onNavigate || (url => window.location.assign(url)))(contactLinks.telegram.href)
      }
    } catch (error) {
      setMessage(leadErrorMessage(error))
      setStatus('error')
    } finally {
      sending.current = false
    }
  }

  return <section className="lead-form" aria-labelledby={`${id}-title`} data-source={source}>
    {headingLevel === 2 ? <h2 id={`${id}-title`}>Обсудим обучение?</h2> : <h3 id={`${id}-title`}>Обсудим обучение?</h3>}
    <p className="lead-form__intro">Оставь имя и телефон. Ответим на вопросы и поможем выбрать пакет.</p>
    <form ref={form} onSubmit={submit} method="post" action="/send.php" noValidate aria-busy={status === 'pending'}>
      <fieldset disabled={!ready || status === 'pending' || status === 'success'}>
        <legend className="lead-form__legend">Данные для связи</legend>
        <div className="lead-form__fields">
          <div className="lead-form__field">
            <label htmlFor={`${id}-name`}>Твоё имя</label>
            <input id={`${id}-name`} name="name" autoComplete="given-name" maxLength={100} required value={values.name} onChange={event => update('name', event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${id}-name-error` : undefined} />
            {errors.name && <p id={`${id}-name-error`} className="lead-form__error">{errors.name}</p>}
          </div>
          <div className="lead-form__field">
            <label htmlFor={`${id}-phone`}>Телефон для связи</label>
            <input id={`${id}-phone`} type="tel" inputMode="tel" name="phone" autoComplete="tel" maxLength={30} required value={values.phone} onChange={event => update('phone', event.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? `${id}-phone-error` : undefined} />
            {errors.phone && <p id={`${id}-phone-error`} className="lead-form__error">{errors.phone}</p>}
          </div>
        </div>
        <div className="lead-form__consent">
          <input id={`${id}-consent`} type="checkbox" name="consent" checked={values.consent} required onChange={event => update('consent', event.target.checked)} aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? `${id}-consent-error` : undefined} />
          <label htmlFor={`${id}-consent`}>Я даю своё согласие на обработку моих персональных данных на условиях, определённых <a href={privacyPolicy.href} target="_blank" rel="noopener">политикой конфиденциальности</a>.</label>
        </div>
        {errors.consent && <p id={`${id}-consent-error`} className="lead-form__error">{errors.consent}</p>}
        <button type="submit" className="button-primary" disabled={status === 'pending' || status === 'success'}>{status === 'pending' ? 'Отправляем…' : status === 'success' ? 'Заявка принята' : 'Свяжитесь со мной'}</button>
      </fieldset>
      <SubmissionStatus status={status} successMode={successMode} message={message} id={`${id}-status`} />
      <noscript><p>Для отправки формы нужен JavaScript. Позвони или напиши нам по ссылкам ниже.</p></noscript>
    </form>
    <div className="lead-form__direct">
      <p>{status === 'error' ? 'Свяжись с администратором напрямую:' : 'Или свяжись с администратором напрямую:'}</p>
      <div><a href={contactLinks.telegram.href} onClick={isGithubPages ? undefined : event => submitToMessenger(event, 'telegram')}>Telegram</a><a href={contactLinks.whatsapp.href} onClick={isGithubPages ? undefined : event => submitToMessenger(event, 'whatsapp')}>WhatsApp</a><a href={contactLinks.phone.href}>{contactLinks.phone.label}</a></div>
    </div>
  </section>
}
