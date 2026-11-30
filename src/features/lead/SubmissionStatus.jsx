import React from 'react'

export default function SubmissionStatus({ status, successMode = 'form', message, id }) {
  return <p id={id} className={`lead-form__status lead-form__status--${status}`} role="status" aria-live="polite" aria-atomic="true">
    {status === 'pending' && 'Отправляем заявку…'}
    {status === 'success' && (successMode === 'messenger'
      ? 'Заявка принята. Администратор свяжется с тобой по указанному телефону.'
      : <><strong>Готово! Заявка принята</strong>{' '}Мы с вами свяжемся и всё расскажем.</>)}
    {status === 'error' && message}
  </p>
}
