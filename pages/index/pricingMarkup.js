import { canSubmitLead } from '../../src/features/lead/availability'
import { programs, transmissions, practiceText, formatAmount, paymentPlan, requestHref } from '../../src/content/prices'

const adviceLink = `<a class="pricing-story__advice-link" href="/sovety/">
  <span class="advice-stack" aria-hidden="true">
    <img src="/assets/images/generated/advice/evening-768.webp" alt="" loading="lazy">
    <img src="/images/hero/hero-v3.webp" alt="" loading="lazy">
    <img src="/assets/images/generated/advice/meeting-768.webp" alt="" loading="lazy">
  </span>
  <span class="advice-caption"><strong>Что спросить у&nbsp;автошколы?</strong><span>6 вопросов перед записью</span></span>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>
</a>`

function mobilePrices(paymentDetails, note) {
  const offer = programs.automatic
  return `<div class="wrap mobile-prices" data-box="${offer.id}">
    <h2>Выбери свой курс</h2>
    <div class="course-ticket">
      <div class="course-gears" role="group" aria-label="Коробка передач">
        ${Object.entries(transmissions).map(([box, gear]) =>
          `<button type="button" data-course-box="${box}" aria-pressed="${box === offer.id}">${gear.name}</button>`
        ).join('')}
      </div>
      <div class="course-total" aria-live="polite" aria-atomic="true">
        <strong>${formatAmount(offer.amount)}&nbsp;₽</strong>
        <span>${offer.practiceHours} ч практики</span>
      </div>
      <p>Теория включена</p>
      <a class="course-request" data-price-context="beginner" href="${requestHref('beginner', offer.id)}">${canSubmitLead ? 'Записаться на курс' : 'Связаться по курсу'} <span aria-hidden="true">→</span></a>
    </div>
    <details class="course-info" name="home-course">
      <summary>Что входит в курс</summary>
      <div>
        <ul>${offer.inclusions.map(item => `<li>${item}</li>`).join('')}</ul>
        <a href="/stoimost/?box=${offer.id}#ceny">Все программы и цены <span aria-hidden="true">↗</span></a>
      </div>
    </details>
    <details class="course-payment" name="home-course">
      <summary><span><b>Оплата и льготы</b><small>${paymentPlan.payments} платежа без переплат</small></span></summary>
      <div>
        ${paymentDetails.join('')}
        ${note}
      </div>
    </details>
    ${adviceLink}
  </div>`
}

function choice(box) {
  const { name, code } = transmissions[box]
  const offer = programs[box]
  return `<button id="${box === 'manual' ? 'btnMKPP' : 'btnAKPP'}" type="button" aria-pressed="false" aria-controls="pricing-offers">
    <span class="pricing-story__choice-name">${name}</span>
    <span class="pricing-story__choice-detail">${code} · ${offer.practiceHours} ч</span>
  </button>`
}

function offerCard(exp) {
  const beginner = exp === 'beginner'
  const offer = beginner ? programs.automatic : programs.start
  const hours = beginner ? practiceText(offer) : `${practiceText(offer)} на АКПП`
  const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>'
  return `<div class="pcard${beginner ? ' featured' : ''}">
    <span class="ptag">${beginner ? 'Первый курс' : 'Уже учился и водил'}</span>
    <span class="gearbox-tag" data-gearbox-tag aria-label="Коробка передач: АКПП">АКПП</span>
    <h3>${offer.title}</h3>
    <div class="amount"><span${beginner ? ' id="extPrice"' : ''}>${formatAmount(offer.amount)}</span> <span>₽</span></div>
    <ul><li>${tick}<b id="${beginner ? 'extHours' : 'experienceHours'}">${hours}</b></li>
    ${offer.inclusions.map(item => `<li>${tick}<span>${item}</span></li>`).join('')}</ul>
    <a href="${requestHref(exp, 'automatic')}" class="btn ${beginner ? 'btn-primary' : 'btn-ghost'}" data-price-context="${exp}">${canSubmitLead ? 'Оставить заявку' : 'Связаться по курсу'}</a>
  </div>`
}

function takeElementByClass(markup, tagName, className) {
  const marker = `<${tagName} class="${className}"`
  const start = markup.indexOf(marker)
  if (start < 0) throw new Error(`Missing pricing block: ${className}`)
  const openEnd = markup.indexOf('>', start) + 1
  const tags = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'g')
  tags.lastIndex = openEnd
  let depth = 1
  let match
  while ((match = tags.exec(markup))) {
    if (match[0].startsWith(`</${tagName}`)) depth -= 1
    else if (!match[0].endsWith('/>')) depth += 1
    if (depth === 0) {
      const end = tags.lastIndex
      return { element: markup.slice(start, end), rest: markup.slice(0, start) + markup.slice(end) }
    }
  }
  throw new Error(`Unclosed pricing block: ${className}`)
}

export function decoratePricingSection(markup, { pageHeading = false } = {}) {
  let benefitCount = 0
  const paymentDetails = []
  let decorated = markup
    .replace('<div class="wrap">', '<div class="wrap pricing-story">')
    .replace('<div class="sec-head">', '<div class="sec-head pricing-story__intro">')
    .replace('<div class="pgrid" id="paymentBenefits" style="max-width:880px;margin:0 auto 32px">', '<div class="pricing-story__benefits" id="paymentBenefits" role="group" aria-label="Дополнительные условия оплаты">')
    .replace('<div class="box-switch">', '<div class="box-switch pricing-story__switch" role="group" aria-label="Выбор коробки передач" aria-describedby="gearbox-prompt">')
    .replace('<div class="prices">', '<div class="prices pricing-story__offers" id="pricing-offers" aria-hidden="true" inert>')
    .replace('<div class="starts starts-wide" id="startsPrice"', '<div class="starts starts-wide pricing-story__starts" id="startsPrice"')
    .replace('<p class="price-note">', '<p class="price-note pricing-story__note">')
    .replace('{{transmissions}}', choice('automatic') + choice('manual'))
    .replace('{{offers}}', offerCard('beginner') + offerCard('experience'))

  decorated = decorated.replace(/<div class="pay-callout">[\s\S]*?<b>([\s\S]*?)<\/b><span>([\s\S]*?)<\/span>[\s\S]*?<\/div>\s*<\/div>/, (_, title, body) => {
    benefitCount += 1
    paymentDetails.push(`<p>${body}</p>`)
    return `<div class="pay-callout price-faq" data-price-faq><button class="price-faq__summary" data-price-faq-trigger type="button" aria-expanded="false" aria-controls="pricing-benefit-${benefitCount}"><span class="price-faq__icon price-faq__icon--currency" aria-hidden="true">₽</span><span class="price-faq__title" role="heading" aria-level="3">${title}</span><span class="price-faq__chevron" aria-hidden="true"></span></button><div class="price-faq__body collapse-motion" data-price-faq-panel id="pricing-benefit-${benefitCount}" aria-hidden="true" inert><p>${body}</p></div></div>`
  })
  decorated = decorated.replace(/<div class="pitem">\s*(<svg[\s\S]*?<\/svg>)\s*<div><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><\/div>\s*<\/div>/g, (_, icon, title, body) => {
    benefitCount += 1
    paymentDetails.push(`<p><b>${title}</b>${body}</p>`)
    return `<div class="pitem price-faq" data-price-faq><button class="price-faq__summary" data-price-faq-trigger type="button" aria-expanded="false" aria-controls="pricing-benefit-${benefitCount}"><span class="price-faq__icon" aria-hidden="true">${icon}</span><span class="price-faq__title" role="heading" aria-level="3">${title}</span><span class="price-faq__chevron" aria-hidden="true"></span></button><div class="price-faq__body collapse-motion" data-price-faq-panel id="pricing-benefit-${benefitCount}" aria-hidden="true" inert><p>${body}</p></div></div>`
  })
  if (benefitCount !== 3) throw new Error(`Expected 3 pricing support accordions, received ${benefitCount}`)

  const wrapper = takeElementByClass(decorated, 'div', 'wrap pricing-story')
  let content = wrapper.element.slice(wrapper.element.indexOf('>') + 1, -6)
  const intro = takeElementByClass(content, 'div', 'sec-head pricing-story__intro')
  content = intro.rest
  const switcher = takeElementByClass(content, 'div', 'box-switch pricing-story__switch')
  content = switcher.rest
  const offers = takeElementByClass(content, 'div', 'prices pricing-story__offers')
  content = offers.rest
  const installment = takeElementByClass(content, 'div', 'pay-callout price-faq')
  content = installment.rest
  const benefits = takeElementByClass(content, 'div', 'pricing-story__benefits')
  content = benefits.rest
  const starts = takeElementByClass(content, 'div', 'starts starts-wide pricing-story__starts')
  content = starts.rest
  const note = takeElementByClass(content, 'p', 'price-note pricing-story__note')
  const support = `<div class="pricing-story__support">${installment.element}${benefits.element}${note.element}${adviceLink}</div>`
  const selectorArea = `<div class="pricing-story__selector-area"><p class="pricing-story__prompt" id="gearbox-prompt">С нуля · выбери коробку, чтобы увидеть состав курса</p>${switcher.element}<p class="pricing-story__experienced">Уже учился и водил? <strong>${programs.start.practiceHours} ч за ${formatAmount(programs.start.amount)}&nbsp;₽</strong> на любой коробке.</p><div class="pricing-story__offers-reveal">${offers.element}</div></div>`
  const ordered = `${intro.element}${selectorArea}${support}`
  const mobile = pageHeading ? '' : mobilePrices(paymentDetails, note.element)
  const result = decorated.replace(wrapper.element, `<div class="wrap pricing-story" data-selection="none">${ordered}</div>${mobile}`)
  return pageHeading ? result.replaceAll('aria-level="3"', 'aria-level="2"') : result
}
