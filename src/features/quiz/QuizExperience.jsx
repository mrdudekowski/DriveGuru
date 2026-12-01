import React, { useEffect, useRef } from 'react'
import SourceSection from '../../components/SourceSection'
import quiz from '../../content/source-sections/quiz.html?raw'

const modalStyles = `
.quiz-experience--home:not(.is-open) { display: none; }
.source-content .start-card { text-decoration: none; }
.quiz-experience:not(.is-open) .source-content :focus-visible { outline: 2px solid #010101; outline-offset: 2px; box-shadow: 0 0 0 4px var(--color-yellow); }
.quiz-experience.is-open .source-content :focus-visible { outline: 2px solid var(--color-yellow); outline-offset: 2px; box-shadow: 0 0 0 4px #010101; }
.quiz-experience.is-open { position: fixed; z-index: 1100; inset: 0; display: flex; align-items: center; justify-content: center; padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left)); }
.quiz-modal-backdrop { display: none; }
.quiz-experience.is-open .quiz-modal-backdrop { display: block; position: fixed; inset: 0; border: 0; background: rgb(0 0 0 / 78%); }
.quiz-modal-sheet { display: contents; }
.quiz-experience.is-open .quiz-modal-sheet { position: relative; z-index: 1; display: block; width: min(100%, 760px); max-height: calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 32px); overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding: 24px; border: 1px solid rgb(247 246 241 / 18%); border-radius: 12px; background: #010101; color: #F7F6F1; }
.quiz-modal-close { display: none; }
.quiz-experience.is-open .quiz-modal-close { display: grid; position: sticky; z-index: 2; top: 0; float: right; width: 44px; height: 44px; place-items: center; border: 1px solid rgb(247 246 241 / 35%); border-radius: 8px; background: #010101; color: #F7F6F1; font: inherit; font-size: 28px; cursor: pointer; }
.quiz-experience.is-open .quiz-modal-close:focus-visible { outline: 2px solid var(--color-yellow); outline-offset: 2px; box-shadow: 0 0 0 4px #010101; }
.quiz-modal-heading { display: none; }
.quiz-experience.is-open .quiz-modal-heading { display: block; padding: 8px 56px 16px 0; }
.quiz-experience.is-open .quiz-modal-heading h3 { margin: 0; }
.quiz-experience.is-open .quiz-modal-heading em { color: var(--color-yellow); font-style: normal; }
.quiz-experience.is-open .quiz-modal-heading p { margin: 8px 0 0; }
.quiz-experience.is-open #quiz { margin: 0; padding: 0; background: transparent; }
.quiz-experience.is-open #quiz > .wrap { width: 100%; padding: 0; }
.quiz-experience.is-open #quiz > .wrap > .sec-head { display: none; }
.quiz-experience.is-open #quiz .quiz { max-width: none; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; }
@media (max-width: 600px) { .quiz-experience.is-open { align-items: stretch; padding: 0; } .quiz-experience.is-open .quiz-modal-sheet { width: 100%; height: 100dvh; max-height: 100dvh; padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left)); border: 0; border-radius: 0; } }
@media (prefers-reduced-motion: reduce) { .quiz-experience.is-open, .quiz-experience.is-open * { scroll-behavior: auto; animation: none !important; transition: none !important; } }
`

export default function QuizExperience({ home = false, pageHeading = false }) {
  const hostRef = useRef(null)
  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined
    let trigger = null
    let scrollY = 0
    let bodyStyle = null
    let inertSiblings = []
    const originalHostInert = host.inert
    const originalHostAriaHidden = host.getAttribute('aria-hidden')
    const originalRole = host.getAttribute('role')
    const originalModal = host.getAttribute('aria-modal')
    const originalLabelledBy = host.getAttribute('aria-labelledby')
    if (home) { host.inert = true; host.setAttribute('aria-hidden', 'true') }

    function setBackgroundInert() {
      inertSiblings = []
      let branch = host
      while (branch.parentElement) {
        const parent = branch.parentElement
        for (const sibling of parent.children) {
          if (sibling === branch) continue
          inertSiblings.push({ node: sibling, inert: sibling.inert, ariaHidden: sibling.getAttribute('aria-hidden') })
          sibling.inert = true
          sibling.setAttribute('aria-hidden', 'true')
        }
        if (parent === document.body) break
        branch = parent
      }
    }
    function restoreBackground() {
      for (const item of inertSiblings) {
        item.node.inert = item.inert
        if (item.ariaHidden === null) item.node.removeAttribute('aria-hidden')
        else item.node.setAttribute('aria-hidden', item.ariaHidden)
      }
      inertSiblings = []
    }
    function lockScroll() {
      scrollY = window.scrollY
      bodyStyle = { position: document.body.style.position, top: document.body.style.top, width: document.body.style.width, overflow: document.body.style.overflow }
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.width = '100%'
      document.body.style.overflow = 'hidden'
    }
    function unlockScroll() {
      if (!bodyStyle) return
      document.body.style.position = bodyStyle.position
      document.body.style.top = bodyStyle.top
      document.body.style.width = bodyStyle.width
      document.body.style.overflow = bodyStyle.overflow
      bodyStyle = null
      window.scrollTo(0, scrollY)
    }
    function focusableElements() {
      return [...host.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(node => node.getClientRects().length > 0)
    }
    function close(restoreFocus = true) {
      if (!host.classList.contains('is-open')) return
      host.classList.remove('is-open')
      host.querySelectorAll('[data-quiz-dynamic-heading]').forEach(node => node.setAttribute('aria-level', pageHeading ? '2' : '3'))
      host.inert = home ? true : originalHostInert
      if (home) host.setAttribute('aria-hidden', 'true')
      else if (originalHostAriaHidden === null) host.removeAttribute('aria-hidden')
      else host.setAttribute('aria-hidden', originalHostAriaHidden)
      if (originalRole === null) host.removeAttribute('role'); else host.setAttribute('role', originalRole)
      if (originalModal === null) host.removeAttribute('aria-modal'); else host.setAttribute('aria-modal', originalModal)
      if (originalLabelledBy === null) host.removeAttribute('aria-labelledby'); else host.setAttribute('aria-labelledby', originalLabelledBy)
      restoreBackground()
      unlockScroll()
      const focusTarget = trigger
      if (restoreFocus && focusTarget?.isConnected) requestAnimationFrame(() => focusTarget.focus({ preventScroll: true }))
      trigger = null
    }
    function open(event) {
      if (host.classList.contains('is-open')) { event.preventDefault(); return }
      const detail = event.detail || {}
      trigger = detail.trigger instanceof HTMLElement ? detail.trigger : document.activeElement
      host.inert = false
      host.removeAttribute('aria-hidden')
      host.classList.add('is-open')
      host.querySelectorAll('[data-quiz-dynamic-heading]').forEach(node => node.setAttribute('aria-level', '3'))
      host.setAttribute('role', 'dialog')
      host.setAttribute('aria-modal', 'true')
      host.setAttribute('aria-labelledby', 'quiz-modal-title')
      const label = host.querySelector('[data-quiz-group-label]')
      if (label) label.textContent = detail.label || ''
      const badge = host.querySelector('[data-quiz-group-badge]')
      if (badge) badge.textContent = `${detail.weekday || ''} · теория в классе или онлайн`
      const intro = host.querySelector('[data-quiz-modal-intro]')
      const result = host.querySelector('#quizResult')
      if (intro) intro.hidden = !!result?.classList.contains('on')
      try {
        setBackgroundInert()
        lockScroll()
      } catch {
        close(false)
        return
      }
      event.preventDefault()
      const quizBody = host.querySelector('#quizBody')
      const bodyVisible = !!quizBody && !quizBody.hidden && quizBody.getClientRects().length > 0
      const firstOption = bodyVisible ? [...host.querySelectorAll('.q-opt')].find(node => node.getClientRects().length > 0 && !node.disabled) : null
      const nameField = host.querySelector('#inName')
      const nameVisible = !!nameField && nameField.getClientRects().length > 0 && !nameField.disabled
      const first = firstOption || (nameVisible ? nameField : null) || host.querySelector('.quiz-modal-close')
      requestAnimationFrame(() => first?.focus({ preventScroll: true }))
    }
    function onClick(event) { if (event.target.closest('[data-quiz-close]')) close() }
    function onKeyDown(event) {
      if (!host.classList.contains('is-open')) return
      if (event.key === 'Escape') { event.preventDefault(); close(); return }
      if (event.key !== 'Tab') return
      const items = focusableElements()
      if (!items.length) { event.preventDefault(); host.querySelector('.quiz-modal-close')?.focus(); return }
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && (document.activeElement === first || !host.contains(document.activeElement))) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && (document.activeElement === last || !host.contains(document.activeElement))) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('driveguru:open-quiz-modal', open)
    host.addEventListener('click', onClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      close(false)
      window.removeEventListener('driveguru:open-quiz-modal', open)
      host.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [home])

  return (
    <div ref={hostRef} className={`quiz-experience${home ? ' quiz-experience--home' : ''}`} data-page-heading={pageHeading ? 'true' : undefined} aria-hidden={home ? 'true' : undefined} inert={home}>
      <style>{modalStyles}</style>
      <div className="quiz-modal-backdrop" data-quiz-close />
      <div className="quiz-modal-sheet">
        <button type="button" className="quiz-modal-close" data-quiz-close aria-label="Закрыть">×</button>
        <header className="quiz-modal-heading">
          <span data-quiz-group-badge />
          <h3 id="quiz-modal-title">Записываемся в группу <em data-quiz-group-label /></h3>
          <p data-quiz-modal-intro>Сначала 3 коротких вопроса — посчитаем цену под тебя.<br />Потом оставишь телефон, и мы поможем записаться. Ни к чему не обязывает.</p>
        </header>
        <SourceSection html={quiz} headingPlan={pageHeading ? 'cost-quiz' : undefined} />
      </div>
    </div>
  )
}
