import React, { useEffect, useId, useRef, useState } from 'react'
import { contactLinks, privacyPolicy } from '../../data/contacts'
import { leadErrorMessage, markLeadGoal, submitLead, trackLeadChannel } from '../../services/leadSubmission'
import { transmissions } from '../../content/prices'
import { validateLead } from './validation'
import SubmissionStatus from './SubmissionStatus'
import { canSubmitLead } from './availability'
import './LeadForm.css'

export default function LeadForm({ source, leadData: fallbackLeadData = {}, context, onSuccess, onPendingChange, headingLevel = 3, showDirectContacts = true, compact = false, aside, submissionAvailable = canSubmitLead }) {
  const leadData = context?.leadData || fallbackLeadData
  const contextKey = context?.key || JSON.stringify(leadData)
  const previousContext = useRef(contextKey)
  const pendingCallback = useRef(onPendingChange)
  pendingCallback.current = onPendingChange
  const id = useId()
  const form = useRef(null)
  const sending = useRef(false)
  const [ready, setReady] = useState(false)
  const [values, setValues] = useState({ name: '', phone: '', transmission: '', consent: false })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')
  const formHeading = submissionAvailable ? 'Оставить заявку' : 'Связаться с администратором'
  const direct = useRef(null)
  const isMobileContract = context?.key === 'mobile-contract'
  const selected = isMobileContract && transmissions[values.transmission]
  const box = selected ? `${selected.name} (${selected.code})` : leadData.box || ''
  const details = isMobileContract
    ? `${selected ? `Коробка передач — ${box}. ` : ''}Подскажите, как договориться о выезде?`
    : context?.summary.join(' ')
  const draft = context && context.key !== 'training'
    ? '?text=' + encodeURIComponent(`Здравствуйте! Меня интересует ${context.leadData?.service || context.title}. ${details}`)
    : ''
  useEffect(() => {
    if (status === 'error') direct.current?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' })
  }, [status])

  useEffect(() => { setReady(true) }, [])
  useEffect(() => {
    if (previousContext.current === contextKey) return
    previousContext.current = contextKey
    setStatus('idle')
    setMessage('')
    setErrors({})
    setValues(previous => ({ ...previous, transmission: '', consent: false }))
  }, [contextKey])
  useEffect(() => {
    pendingCallback.current?.(status === 'pending')
    return () => { if (status === 'pending') pendingCallback.current?.(false) }
  }, [status])

  function update(field, value) {
    setValues(previous => ({ ...previous, [field]: value }))
    setErrors(previous => ({ ...previous, [field]: undefined }))
    if (status !== 'pending') setStatus('idle')
  }

  function makePayload(channel) {
    return {
      name: values.name.trim(), phone: values.phone.trim(),
      goal: leadData.goal || '', box, exp: leadData.exp || '',
      price: leadData.price || '', group: leadData.group || '',
      ...(leadData.service ? { service: leadData.service, serviceDetails: leadData.serviceDetails || '' } : {}),
      channel: `${channel}${leadData.service ? ` · услуга ${leadData.service}` : ''}${leadData.group ? ` · группа ${leadData.group}` : ''}`,
      consent: values.consent ? 'да' : 'нет', website: '',
    }
  }

  function validate() {
    const nextErrors = validateLead(values)
    if (isMobileContract && !selected) nextErrors.transmission = 'Выбери коробку передач.'
    setErrors(nextErrors)
    const firstError = Object.keys(nextErrors)[0]
    if (firstError === 'transmission') form.current?.querySelector('[name="transmission"]')?.focus()
    else if (firstError) form.current?.elements.namedItem(firstError)?.focus()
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
    if (!submissionAvailable || sending.current || status === 'success' || !validate()) return
    sending.current = true
    setStatus('pending')
    try {
      await accepted(makePayload('форма на сайте'), 'форма')
      setStatus('success')
      onSuccess?.()
    } catch (error) {
      setMessage(leadErrorMessage(error))
      setStatus('error')
    } finally {
      sending.current = false
    }
  }

  const gearChoice = isMobileContract && <fieldset className="contract-gear" aria-describedby={errors.transmission ? `${id}-gear-error` : undefined}>
    <legend>Коробка передач</legend>
    <div>{Object.entries(transmissions).map(([key, gear]) =>
      <label key={key}>
        <input type="radio" name="transmission" value={key} required={submissionAvailable} checked={values.transmission === key} onChange={() => update('transmission', key)} />
        {gear.name}
      </label>
    )}</div>
    {errors.transmission && <p className="lead-form__error" id={`${id}-gear-error`}>{errors.transmission}</p>}
  </fieldset>
  const selection = context && (!compact || context.key !== 'training') && <div className="lead-form__context"><p><strong>Выбрано: {context.title}</strong></p>{context.summary.map(line => <p key={line}>{line}</p>)}{context.changeHref && <a className="action-text" href={context.changeHref}>Изменить программу</a>}</div>

  return <section className="lead-form" aria-labelledby={`${id}-title`} data-source={source}>
    {headingLevel === 2 ? <h2 className="lead-form__title" tabIndex={-1} id={`${id}-title`}>{formHeading}</h2> : <h3 className="lead-form__title" tabIndex={-1} id={`${id}-title`}>{formHeading}</h3>}
    {submissionAvailable && <p className="lead-form__intro">{compact ? 'Свяжемся с тобой и ответим на вопросы.' : 'Оставь имя и телефон — администратор свяжется с тобой.'}</p>}
    {!submissionAvailable && <div className="lead-form__layout">
      {selection && <div className="lead-form__entry">{selection}{gearChoice}</div>}
      {aside}
    </div>}
    {!submissionAvailable && <p className="lead-form__notice">Чтобы оставить заявку, напиши или позвони администратору.</p>}
    {submissionAvailable && <>
    <form ref={form} onSubmit={submit} method="post" action="/send.php" noValidate aria-busy={status === 'pending'}>
      <fieldset disabled={!ready || status === 'pending' || status === 'success'} aria-label={compact ? 'Данные для связи' : undefined}>
        {!compact && <legend className="lead-form__legend">Данные для связи</legend>}
        <div className="lead-form__layout">
          <div className="lead-form__entry">
            {selection}
            <div className="lead-form__fields">
              <div className="lead-form__field">
                <label htmlFor={`${id}-name`}>Твоё имя</label>
                <input id={`${id}-name`} name="name" placeholder={compact ? 'Как к тебе обращаться' : undefined} autoComplete="given-name" maxLength={100} required value={values.name} onChange={event => update('name', event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${id}-name-error` : undefined} />
                {errors.name && <p id={`${id}-name-error`} className="lead-form__error">{errors.name}</p>}
              </div>
              <div className="lead-form__field">
                <label htmlFor={`${id}-phone`}>Телефон для связи</label>
                <input id={`${id}-phone`} type="tel" inputMode="tel" name="phone" placeholder={compact ? '+7 999 123-45-67' : undefined} autoComplete="tel" maxLength={30} required value={values.phone} onChange={event => update('phone', event.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={[!compact && `${id}-phone-hint`, errors.phone && `${id}-phone-error`].filter(Boolean).join(' ') || undefined} />
                {!compact && <p className="lead-form__hint" id={`${id}-phone-hint`}>Например, +7 999 123-45-67</p>}
                {errors.phone && <p id={`${id}-phone-error`} className="lead-form__error">{errors.phone}</p>}
              </div>
            </div>
          </div>
          {gearChoice}
          <div className="lead-form__actions">
            <div className="lead-form__consent">
              <input id={`${id}-consent`} type="checkbox" name="consent" checked={values.consent} required onChange={event => update('consent', event.target.checked)} aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? `${id}-consent-error` : undefined} />
              <label htmlFor={`${id}-consent`}>{compact ? 'Я даю своё согласие на обработку персональных данных в соответствии с ' : 'Я даю своё согласие на обработку моих персональных данных на условиях, определённых '}<a href={privacyPolicy.href} target="_blank" rel="noopener">политикой конфиденциальности</a>.</label>
            </div>
            {errors.consent && <p id={`${id}-consent-error`} className="lead-form__error">{errors.consent}</p>}
            <button type="submit" className="button-primary" disabled={status === 'pending' || status === 'success'}>{status === 'pending' ? 'Отправляем…' : status === 'success' ? 'Заявка принята' : 'Оставить заявку'}</button>
          </div>
          {aside}
        </div>
      </fieldset>
      <SubmissionStatus status={status} message={message} id={`${id}-status`} />
      <noscript><p>Для формы нужен JavaScript. <a href={contactLinks.phone.href}>Позвонить администратору</a></p></noscript>
    </form></>}
    {(showDirectContacts || !submissionAvailable || status === 'error') && <div className="lead-form__direct" ref={direct}>
      {submissionAvailable && <p>Можно связаться напрямую</p>}
      <div><a href={contactLinks.telegram.href + draft}>Telegram</a><a href={contactLinks.whatsapp.href + draft}>WhatsApp</a><a href={contactLinks.phone.href}>{contactLinks.phone.label}</a></div>
    </div>}
  </section>
}
