import { programs, transmissions, practiceText, formatAmount, requestHref } from '../../content/prices'
import { leadErrorMessage, markLeadGoal, submitLead, trackLeadChannel } from '../../services/leadSubmission'

const questions = [
  { key: 'goal', question: 'Что для тебя сейчас главное?', options: [['Побороть страх за рулём', '🫶'], ['Получить права побыстрее', '⚡'], ['Уверенно ездить после прав', '🚗']] },
  { key: 'box', question: 'На какой коробке хочешь учиться?', options: [['Автомат (АКПП)', 'A'], ['Механика (МКПП)', 'M'], ['Ещё не решил', '?']] },
  { key: 'exp', question: 'Уже проходил(а) обучение в другой автошколе и есть опыт вождения?', options: [['Да, учился(ась) в другой автошколе и есть опыт', '✓'], ['Нет, нужна полная программа', '0']] },
]
const groups = [
  { date: '2026-11-15' },
  { date: '2026-11-30' },
]
const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
const weekdays = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']
const dateFromKey = key => { const [year, month, day] = key.split('-').map(Number); return new Date(year, month - 1, day) }
const text = (root, selector, value) => { const node = root.querySelector(selector); if (node) node.textContent = value; return node }
const setHidden = (node, hidden) => { if (node) node.style.display = hidden ? 'none' : '' }

function listFutureGroups() {
  const now = window.DG_TODAY ? new Date(window.DG_TODAY) : new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return groups.map(group => {
    const start = dateFromKey(group.date)
    return { key: group.date, start, closed: !!group.closed, label: `${start.getDate()} ${months[start.getMonth()]}`, weekday: weekdays[start.getDay()] }
  }).filter(group => group.start >= today).sort((a, b) => a.start - b.start)
}

function toast(message) {
  const old = document.querySelector('.dg-toast')
  old?.remove()
  const node = document.createElement('div')
  node.className = 'dg-toast'
  node.textContent = message
  node.setAttribute('role', 'status')
  node.setAttribute('aria-live', 'polite')
  document.body.appendChild(node)
  requestAnimationFrame(() => node.classList.add('on'))
  window.setTimeout(() => { node.classList.remove('on'); window.setTimeout(() => node.remove(), 400) }, 5200)
}

function persistGroup(group) {
  try { window.sessionStorage.setItem('dg.selectedGroup', group?.key || '') } catch { /* keep this selection in memory for the current page */ }
}

export function attachSourceInteractions(root) {
  const futureGroups = listFutureGroups()
  let pickedGroup = null
  try {
    const requested = new URLSearchParams(window.location.search).get('group') || window.sessionStorage.getItem('dg.selectedGroup')
    pickedGroup = futureGroups.find(group => group.key === requested) || null
  } catch { pickedGroup = null }
  let answers = {}
  let step = 0
  let priceText = ''
  let sending = false
  const pricingStory = root.querySelector('.pricing-story')
  const mobilePrices = root.querySelector('.mobile-prices')
  const pricingOffers = pricingStory?.querySelector('.pricing-story__offers')
  const mobilePricingQuery = window.matchMedia('(width < 48rem), (pointer: coarse) and (width < 60rem)')
  if (pricingStory && pricingOffers) {
    pricingStory.dataset.selection = 'none'
    pricingStory.querySelector('#btnAKPP')?.setAttribute('aria-pressed', 'false')
    pricingStory.querySelector('#btnMKPP')?.setAttribute('aria-pressed', 'false')
    pricingStory.querySelector('#btnAKPP')?.classList.remove('active')
    pricingStory.querySelector('#btnMKPP')?.classList.remove('active')
    pricingOffers.setAttribute('aria-hidden', 'true')
    pricingOffers.inert = true
  }

  function setupQuizAccessibility() {
    const question = root.querySelector('#qText')
    const headingLevel = root.closest('.quiz-experience[data-page-heading=true]:not(.is-open)') ? '2' : '3'
    const options = root.querySelector('#qOpts')
    options?.setAttribute('role', 'group')
    options?.setAttribute('aria-labelledby', 'qText')
    if (question) {
      question.setAttribute('role', 'heading')
      question.setAttribute('aria-level', headingLevel)
      question.setAttribute('data-quiz-dynamic-heading', 'true')
      question.setAttribute('tabindex', '-1')
      question.setAttribute('aria-live', 'polite')
    }
    const resultHeading = root.querySelector('#quizResult .rlabel')
    if (resultHeading) {
      resultHeading.setAttribute('role', 'heading')
      resultHeading.setAttribute('aria-level', headingLevel)
      resultHeading.setAttribute('data-quiz-dynamic-heading', 'true')
      resultHeading.setAttribute('tabindex', '-1')
      resultHeading.setAttribute('aria-live', 'polite')
    }
    for (const input of [root.querySelector('#inName'), root.querySelector('#inPhone')]) {
      const field = input?.closest('.field')
      if (!input || !field) continue
      const labelExists = [...field.querySelectorAll('label')].some(label => label.htmlFor === input.id)
      if (!labelExists && input.placeholder) {
        const label = document.createElement('label')
        label.className = 'field-label'
        label.htmlFor = input.id
        label.textContent = input.placeholder
        input.removeAttribute('placeholder')
        field.insertBefore(label, input)
      }
      if (labelExists || input.placeholder) input.removeAttribute('placeholder')
      const error = field.querySelector('.msg')
      if (error) {
        if (!error.id) error.id = `${input.id}-error`
        input.setAttribute('aria-describedby', error.id)
      }
      input.setAttribute('aria-invalid', 'false')
    }
    const consent = root.querySelector('#agree')
    const consentError = root.querySelector('#agreeErr')
    if (consentError) consentError.setAttribute('role', 'alert')
    if (consent && consentError) consent.setAttribute('aria-describedby', consentError.id)
    consent?.setAttribute('aria-invalid', 'false')
  }
  setupQuizAccessibility()

  function showGroupInResult() {
    const node = root.querySelector('#resultGroup')
    const group = pickedGroup || futureGroups.find(item => !item.closed)
    if (!node || !group) { setHidden(node, true); return }
    node.innerHTML = `${pickedGroup ? 'Твоя группа' : 'Ближайшая группа'}: <b>старт ${group.label}</b> · теория очно или онлайн`
    node.style.display = 'block'
  }

  function fillGroupCards() {
    root.querySelectorAll('.starts').forEach(container => {
      if (!futureGroups.length) { container.replaceChildren(); return }
      const title = document.createElement('div')
      title.className = 'starts-title'
      title.textContent = container.dataset.title || ''
      const list = document.createElement('div')
      list.className = 'starts-list'
      futureGroups.forEach(group => {
        const card = document.createElement(group.closed ? 'button' : 'a')
        if (group.closed) {
          card.type = 'button'
          card.disabled = true
        } else {
          card.href = `/kontakty/?group=${encodeURIComponent(group.key)}#request`
        }
        card.className = `start-card${group.closed ? ' closed' : ''}${pickedGroup?.key === group.key ? ' picked' : ''}`
        card.dataset.key = group.key
        card.innerHTML = `<span class="sc-date">${group.label}<small>${group.weekday}</small></span><span class="sc-meta">Теория в классе или онлайн</span><span class="sc-cta">${group.closed ? 'Набор закрыт' : 'Записаться →'}</span>`
        list.appendChild(card)
      })
      container.replaceChildren(title, list)
      if (container.dataset.note) {
        const note = document.createElement('p')
        note.className = 'starts-note'
        note.textContent = container.dataset.note
        container.appendChild(note)
      }
    })
    const pill = root.querySelector('#startPill')
    const first = futureGroups.find(group => !group.closed)
    if (pill && first) pill.innerHTML = `<span class="d"></span>Старт ${first.label} →`
  }

  function renderQuestion(shouldFocus = false) {
    const question = questions[step]
    text(root, '#qText', question.question)
    const options = root.querySelector('#qOpts')
    if (!options) return
    options.setAttribute('role', 'group')
    options.setAttribute('aria-labelledby', 'qText')
    options.replaceChildren()
    question.options.forEach(([label, mark]) => {
      const button = document.createElement('button')
      button.className = 'q-opt'
      button.type = 'button'
      const marker = document.createElement('span')
      marker.className = 'mk'
      marker.textContent = mark
      if (mark === '🫶') marker.dataset.visualMarker = 'comfort'
      const caption = document.createElement('span')
      caption.textContent = label
      button.append(marker, caption)
      options.appendChild(button)
    })
    text(root, '#stepNum', String(step + 1))
    text(root, '#stepPct', `${Math.round((step + 1) / questions.length * 100)}%`)
    const progress = root.querySelector('#progFill')
    if (progress) progress.style.width = `${Math.max(5, Math.round(step / questions.length * 100))}%`
    setHidden(root.querySelector('#quizBack'), step === 0)
    if (shouldFocus) requestAnimationFrame(() => root.querySelector('#qText')?.focus())
  }

  function showResult() {
    const beginner = (answers.exp || '').startsWith('Нет')
    const mechanical = (answers.box || '').startsWith('Механика')
    const undecided = (answers.box || '').startsWith('Ещё')
    const boxText = mechanical ? 'на механике (МКПП)' : undecided ? '' : 'на автомате (АКПП)'
    const offer = beginner ? (mechanical ? programs.manual : programs.automatic) : programs.start
    const { amount } = offer
    const hours = undecided && beginner ? 'Практика на выбранной коробке передач' : practiceText(offer)
    const finalPrice = text(root, '#finalPrice', `${undecided && beginner ? 'от ' : ''}${amount.toLocaleString('ru-RU')} ₽`)
    priceText = finalPrice?.textContent || ''
    setHidden(root.querySelector('#oldPrice'), true)
    const goalLine = {
      'Побороть страх за рулём': 'Начнём в твоём темпе — торопить никто не будет.',
      'Получить права побыстрее': 'Подберём плотный график, чтобы не растягивать.',
      'Уверенно ездить после прав': 'Много практики по городу — чтобы после экзамена сразу поехать.',
    }[answers.goal || ''] || ''
    const description = beginner
      ? `Полная программа ${boxText} — для обучения с нуля.${undecided ? ` На автомате — ${programs.automatic.practiceHours} часов, на механике — ${programs.manual.practiceHours} часов за ${formatAmount(programs.manual.amount)} ₽.` : ''}`
      : `Пакет ${boxText} — для тех, кто уже проходил обучение в другой автошколе и имеет опыт вождения.`
    text(root, '#resultDesc', `${description}${goalLine ? ` ${goalLine}` : ''}`)
    const inclusionText = [`<b style='color:var(--chalk)'>${hours}</b>`, ...offer.inclusions]
    inclusionText.push('Рассрочка на 3 платежа, первый взнос от 10 000 ₽')
    const inclusionList = root.querySelector('#resultIncl')
    if (inclusionList) inclusionList.innerHTML = inclusionText.map(item => `<li><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg><span>${item}</span></li>`).join('')
    showGroupInResult()
    root.querySelector('#quizBody')?.setAttribute('hidden', '')
    root.querySelector('#quizResult')?.classList.add('on')
    setHidden(root.querySelector('#quizResult'), false)
    requestAnimationFrame(() => root.querySelector('#quizResult .rlabel')?.focus())
  }

  function formPayload(channel) {
    const value = selector => root.querySelector(selector)?.value || ''
    return {
      name: value('#inName').trim(), phone: value('#inPhone').trim(),
      exp: answers.exp || '', box: answers.box || '', goal: answers.goal || '',
      price: priceText, group: pickedGroup?.label || '',
      channel: `${channel}${pickedGroup ? ` · группа ${pickedGroup.label}` : ''}`,
      consent: root.querySelector('#agree')?.checked ? 'да' : 'нет', website: value('#website'),
    }
  }

  function isValid() {
    const name = root.querySelector('#inName')
    const phone = root.querySelector('#inPhone')
    const consent = root.querySelector('#agree')
    const nameOk = (name?.value.trim().length || 0) >= 2
    const phoneValue = phone?.value.trim() || ''
    const digits = phoneValue.replace(/\D/g, '')
    const phoneOk = /^[+0-9()\s-]+$/.test(phoneValue) && digits.length >= 10 && digits.length <= 15
    const consentOk = !!consent?.checked
    root.querySelector('#fName')?.classList.toggle('err', !nameOk)
    root.querySelector('#fPhone')?.classList.toggle('err', !phoneOk)
    root.querySelector('#agreeWrap')?.classList.toggle('err', !consentOk)
    root.querySelector('#agreeErr')?.classList.toggle('on', !consentOk)
    name?.setAttribute('aria-invalid', String(!nameOk))
    phone?.setAttribute('aria-invalid', String(!phoneOk))
    consent?.setAttribute('aria-invalid', String(!consentOk))
    if (!nameOk) name?.focus()
    else if (!phoneOk) phone?.focus()
    else if (!consentOk) consent?.focus()
    return nameOk && phoneOk && consentOk
  }

  function messengerMessage(payload) {
    const lines = ['Здравствуйте! Хочу узнать про обучение.', `Меня зовут ${payload.name}.`]
    if (payload.goal) lines.push(`Главное для меня: ${payload.goal.toLowerCase()}.`)
    if (payload.box) lines.push(`Коробка: ${payload.box.trim()}.`)
    if (payload.exp) lines.push(`Обучение: ${payload.exp.startsWith('Нет') ? 'нужна полная программа' : 'уже учился(ась) в другой автошколе и есть опыт вождения'}.`)
    if (payload.price) lines.push(`Расчёт на сайте: ${payload.price}.`)
    if (pickedGroup) lines.push(`Хочу в группу со стартом ${pickedGroup.label}. Подскажите, пожалуйста, что нужно для записи!`)
    else lines.push('Подскажите, пожалуйста, по ближайшему потоку!')
    return lines.join('\n')
  }

  async function send(channel, goalChannel) {
    if (sending || !isValid()) return
    sending = true
    root.querySelector('.lead-form')?.setAttribute('aria-busy', 'true')
    root.querySelectorAll('#btnMain, #btnTg, #btnWa').forEach(button => { button.disabled = true })
    try {
      const payload = formPayload(channel)
      const response = await submitLead(payload)
      if (response.shouldTrack) {
        trackLeadChannel(goalChannel)
        markLeadGoal(response.request_id)
      }
      if (goalChannel === 'форма') {
        const confirmationText = '✓ Заявка принята — мы с вами свяжемся'
        if (root.closest('.quiz-experience.is-open')) {
          const confirmation = root.querySelector('#copyNote')
          if (confirmation) {
            confirmation.textContent = confirmationText
            confirmation.setAttribute('role', 'status')
            confirmation.setAttribute('aria-live', 'polite')
            confirmation.tabIndex = -1
            confirmation.classList.add('on')
            requestAnimationFrame(() => confirmation.focus())
          }
        } else {
          toast(confirmationText)
          const reviews = document.querySelector('#otzyvy')
          if (reviews) reviews.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
        }
      } else {
        const message = messengerMessage(payload)
        if (goalChannel === 'whatsapp') window.location.assign(`https://wa.me/79520823929?text=${encodeURIComponent(message)}`)
        else {
          try { await navigator.clipboard?.writeText(message) } catch { /* allow the user to compose the message */ }
          window.location.assign('https://t.me/guru_raspisanie')
        }
      }
    } catch (error) {
      const message = leadErrorMessage(error)
      if (root.closest('.quiz-experience.is-open')) {
        const errorNotice = root.querySelector('#copyNote')
        if (errorNotice) {
          errorNotice.textContent = message
          errorNotice.setAttribute('role', 'alert')
          errorNotice.setAttribute('aria-live', 'assertive')
          errorNotice.tabIndex = -1
          errorNotice.classList.add('on')
          requestAnimationFrame(() => errorNotice.focus())
        }
      } else toast(message)
    } finally {
      sending = false
      root.querySelector('.lead-form')?.setAttribute('aria-busy', 'false')
      root.querySelectorAll('#btnMain, #btnTg, #btnWa').forEach(button => { button.disabled = false })
    }
  }

  function onClick(event) {
    const option = event.target.closest('#qOpts .q-opt')
    if (option) {
      const question = questions[step]
      const index = [...option.parentElement.children].indexOf(option)
      answers[question.key] = question.options[index][0]
      if (step < questions.length - 1) { step += 1; renderQuestion(true) }
      else showResult()
      return
    }
    if (event.target.closest('#quizBack')) {
      if (step > 0) { step -= 1; renderQuestion(true) }
      return
    }
    const faqTrigger = event.target.closest('[data-price-faq-trigger]')
    if (faqTrigger) {
      const current = faqTrigger.closest('[data-price-faq]')
      const next = faqTrigger.getAttribute('aria-expanded') !== 'true'
      root.querySelectorAll('[data-price-faq]').forEach(item => {
        const open = item === current && next
        item.classList.toggle('is-open', open)
        item.querySelector('[data-price-faq-trigger]')?.setAttribute('aria-expanded', String(open))
        const panel = item.querySelector('[data-price-faq-panel]')
        panel?.setAttribute('aria-hidden', String(!open))
        panel?.toggleAttribute('inert', !open)
      })
      return
    }
    const choice = event.target.closest('#btnAKPP, #btnMKPP, [data-course-box]')
    if (choice) {
      const nextSelection = choice.dataset.courseBox || (choice.id === 'btnMKPP' ? 'manual' : 'automatic')
      const mechanical = nextSelection === 'manual'
      const offer = programs[nextSelection]
      if (mobilePrices && mobilePrices.dataset.box !== nextSelection) {
        mobilePrices.dataset.box = nextSelection
        mobilePrices.querySelectorAll('[data-course-box]').forEach(button => {
          button.setAttribute('aria-pressed', String(button.dataset.courseBox === nextSelection))
        })
        text(mobilePrices, '.course-total strong', `${formatAmount(offer.amount)} ₽`)
        text(mobilePrices, '.course-total span', `${offer.practiceHours} ч практики`)
        mobilePrices.querySelector('.course-info a').href = `/stoimost/?box=${nextSelection}#ceny`
      }
      const selectionChanged = pricingStory && pricingStory.dataset.selection !== nextSelection
      root.querySelector('#btnAKPP')?.classList.toggle('active', !mechanical)
      root.querySelector('#btnMKPP')?.classList.toggle('active', !!mechanical)
      root.querySelector('#btnAKPP')?.setAttribute('aria-pressed', String(!mechanical))
      root.querySelector('#btnMKPP')?.setAttribute('aria-pressed', String(!!mechanical))
      if (pricingStory && pricingOffers) {
        pricingStory.dataset.selection = nextSelection
        if (selectionChanged) pricingStory.dataset.offerMotion = pricingStory.dataset.offerMotion === 'a' ? 'b' : 'a'
        pricingOffers.setAttribute('aria-hidden', 'false')
        pricingOffers.inert = false
      }
      const { code } = transmissions[nextSelection]
      text(root, '#extPrice', formatAmount(offer.amount))
      text(root, '#extHours', practiceText(offer))
      text(root, '#experienceHours', `${practiceText(programs.start)} на ${code}`)
      root.querySelectorAll('[data-gearbox-tag]').forEach(tag => {
        tag.textContent = code
        tag.setAttribute('aria-label', `Коробка передач: ${code}`)
      })
      root.querySelectorAll('[data-price-context]').forEach(link => {
        link.href = requestHref(link.dataset.priceContext, nextSelection)
      })
      if (pricingStory && event.type === 'click') {
        const url = new URL(window.location.href)
        if (mobilePricingQuery.matches) url.searchParams.set('box', nextSelection)
        else url.searchParams.delete('box')
        url.searchParams.delete('price')
        url.hash = 'ceny'
        window.history.replaceState(window.history.state, '', url)
      }
      return
    }
    const groupCard = event.target.closest('.start-card')
    const startPill = event.target.closest('#startPill')
    if (groupCard || startPill) {
      const group = groupCard ? futureGroups.find(item => item.key === groupCard.dataset.key) : futureGroups.find(item => !item.closed)
      if (!group || group.closed) return
      event.preventDefault()
      pickedGroup = group
      persistGroup(group)
      document.querySelectorAll('.start-card').forEach(card => card.classList.toggle('picked', card.dataset.key === group.key))
      window.dispatchEvent(new CustomEvent('driveguru:group-selected', { detail: group.key }))
      window.location.assign(`/kontakty/?group=${encodeURIComponent(group.key)}#request`)
      return
    }
    if (event.target.closest('#btnMain')) { send('форма на сайте', 'форма'); return }
    if (event.target.closest('#btnTg')) { send('ушёл в Telegram', 'telegram'); return }
    if (event.target.closest('#btnWa')) send('ушёл в WhatsApp', 'whatsapp')
  }

  function onGroupSelected(event) {
    pickedGroup = futureGroups.find(group => group.key === event.detail) || null
    persistGroup(pickedGroup)
    document.querySelectorAll('.start-card').forEach(card => {
      card.classList.toggle('picked', card.dataset.key === pickedGroup?.key)
    })
    showGroupInResult()
  }

  function onInput(event) {
    const target = event.target
    if (target.id === 'inName') {
      const invalid = target.value.trim().length < 2
      root.querySelector('#fName')?.classList.toggle('err', invalid)
      target.setAttribute('aria-invalid', String(invalid))
    }
    if (target.id === 'inPhone') {
      const value = target.value.trim()
      const digits = value.replace(/\D/g, '')
      const valid = /^[+0-9()\s-]+$/.test(value) && digits.length >= 10 && digits.length <= 15
      root.querySelector('#fPhone')?.classList.toggle('err', !valid)
      target.setAttribute('aria-invalid', String(!valid))
    }
    if (target.id === 'agree' && target.checked) {
      root.querySelector('#agreeWrap')?.classList.remove('err')
      root.querySelector('#agreeErr')?.classList.remove('on')
      target.setAttribute('aria-invalid', 'false')
    }
  }

  fillGroupCards()
  if (root.querySelector('#quiz')) {
    renderQuestion()
    showGroupInResult()
  }
  // Desktop pricing requires a fresh choice on every page load.
  if (root.querySelector('#ceny')) {
    const box = new URLSearchParams(window.location.search).get('box')
    const button = root.querySelector(box === 'manual' ? '#btnMKPP' : '#btnAKPP')
    if (button && (!pricingStory || (mobilePricingQuery.matches && (box === 'automatic' || box === 'manual')))) {
      onClick({ target: button })
    }
  }
  root.addEventListener('click', onClick)
  root.addEventListener('input', onInput)
  window.addEventListener('driveguru:group-selected', onGroupSelected)
  return () => {
    root.removeEventListener('click', onClick)
    root.removeEventListener('input', onInput)
    window.removeEventListener('driveguru:group-selected', onGroupSelected)
  }
}

