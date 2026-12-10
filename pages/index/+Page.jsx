import React, { useEffect, useRef, useState } from 'react'
import SourceSection from '../../src/components/SourceSection'
import { attachTrainingCarousel } from './trainingCarousel.js'
import top from '../../src/content/source-sections/top.html?raw'
import pochemu from '../../src/content/source-sections/pochemu.html?raw'
import etapy from '../../src/content/source-sections/etapy.html?raw'
import online from '../../src/content/source-sections/online.html?raw'
import ceny from '../../src/content/source-sections/ceny.html?raw'
import otzyvy from '../../src/content/source-sections/otzyvy.html?raw'
import team from '../../src/content/source-sections/team.html?raw'
import { founder } from '../../src/content/brand'
import drug from '../../src/content/source-sections/drug.html?raw'
import finalCta from '../../src/content/source-sections/final-cta.html?raw'
import './HomeHero.css'
import './HomeTeam.css'
import './WhySection.css'
import './TrainingStory.css'
import './OnlineStory.css'
import './PriceSection.css'

function decorateWhySection(markup) {
  const imagePaths = [
    '/assets/images/generated/why/why-vyacheslav-coast-composite-16x9.png',
    '/assets/images/generated/why/why-vladivostok-bridge.webp',
    '/assets/images/generated/why/why-practice-ground.webp',
    '/assets/images/generated/why/why-first-aid-training.webp',
    '/assets/images/generated/why/why-car-keys.webp',
    '/assets/images/generated/why/why-schedule-calendar-highlighted.png',
  ]
  const names = ['instructors', 'district', 'practice', 'first-aid', 'rental', 'schedule']
  let index = 0
  const decorated = markup
    .replace('<div class="feats">', '<div class="feats why-bento">')
    .replace(/<div class="feat">/g, opening => {
      const slot = index++
      if (slot >= names.length) throw new Error('Unexpected extra source benefit in #pochemu')
      const media = imagePaths[slot]
        ? `<figure class="why-card__media" aria-hidden="true"><img src="${imagePaths[slot]}" alt="" loading="lazy" decoding="async"></figure>`
        : '<figure class="why-card__media why-card__media--clock" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="47"/><path d="M60 30v31l22 13"/><path d="M60 7v9M113 60h-9M60 113v-9M7 60h9"/></svg></figure>'
      return `${opening.replace('class="feat"', `class="feat why-card why-card--${names[slot]}"`)}${media}`
    })
  let headingIndex = 0
  const withToggles = decorated.replace(/<h3>([\s\S]*?)<\/h3>\s*<p>/g, (_, title) => {
    const slot = headingIndex++
    const id = `why-copy-${names[slot]}`
    const plainTitle = title.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()
    return `<h3><span>${title}</span><button class="why-card__toggle" type="button" data-why-toggle data-why-title="${plainTitle}" aria-expanded="false" aria-controls="${id}" aria-label="Показать описание: ${plainTitle}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg></button></h3><p id="${id}" aria-hidden="true" inert>`
  })
  if (index !== names.length) throw new Error(`Expected 6 source benefits in #pochemu, received ${index}`)
  if (headingIndex !== names.length) throw new Error(`Expected ${names.length} source benefit headings in #pochemu, received ${headingIndex}`)
  return withToggles
}
function decorateTrainingSection(markup) {
  const imagePaths = [
    '/assets/images/generated/training/theory-give-way-board.webp',
    '/assets/images/generated/training/practice-toyota-bumper-curve-ultrahd-v5.png',
    '/assets/images/generated/training/training-city-golden-bridge-wheel-v6.webp',
  ]
  const sourceSteps = [...markup.matchAll(/<li class="feat">([\s\S]*?)<\/li>/g)]
  if (sourceSteps.length !== imagePaths.length) throw new Error(`Expected ${imagePaths.length} source training steps in #etapy, received ${sourceSteps.length}`)

  const slides = sourceSteps.map(([, sourceContent], slot) => {
    const title = sourceContent.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1]?.replace(/<[^>]+>/g, '').trim()
    if (!title) throw new Error(`Missing title for training step ${slot + 1}`)
    const active = slot === 0
    const content = sourceContent.replace(/<div class="eyebrow">\d+<\/div>/, '')
    return `<article class="training-story__slide${active ? ' is-active' : ''}" data-training-slide="${slot}" role="group" aria-roledescription="слайд" aria-label="Этап ${slot + 1} из ${sourceSteps.length}: ${title}" aria-hidden="${!active}"${active ? ' aria-current="step"' : ' inert'}><figure class="training-story__image"><img src="${imagePaths[slot]}" alt="" loading="${active ? 'eager' : 'lazy'}" decoding="async"></figure><div class="training-story__overlay">${content}</div></article>`
  }).join('')
  const progress = sourceSteps.map(([, sourceContent], slot) => {
    const title = sourceContent.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1]?.replace(/<[^>]+>/g, '').trim()
    return `<button class="training-story__progress-button${slot === 0 ? ' is-progressing' : ''}" type="button" data-training-select="${slot}" aria-label="Показать этап: ${title}" aria-pressed="${slot === 0}"${slot === 0 ? ' aria-current="step"' : ''}><span class="training-story__progress-track"><span class="training-story__progress-fill"></span></span></button>`
  }).join('')
  return markup
    .replace('<div class="wrap">', '<div class="wrap training-story">')
    .replace('<ol class="feats training-steps">', '<div class="training-story__carousel" role="region" aria-label="Этапы обучения" aria-roledescription="карусель"><div class="training-story__slides">')
    .replace(/<li class="feat">[\s\S]*?<\/li>/g, () => '')
    .replace('<div class="training-story__slides">', `<div class="training-story__slides">${slides}`)
    .replace('</ol>', `<div class="training-story__controls"><div class="training-story__progress" aria-label="Этапы обучения">${progress}</div><div class="training-story__arrows"><button class="training-story__arrow" type="button" data-training-prev aria-label="Предыдущий этап"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5m0 0 7-7m-7 7 7 7"/></svg></button><button class="training-story__arrow" type="button" data-training-next aria-label="Следующий этап"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14m0 0-7-7m7 7-7 7"/></svg></button></div></div></div>`)
}

function decorateOnlineSection(markup) {
  let formatCount = 0
  const decorated = markup
    .replace('class="online-card"', 'class="online-card online-story"')
    .replace('class="online-copy"', 'class="online-copy online-story__copy"')
    .replace('<div class="eyebrow">', '<div class="eyebrow online-story__eyebrow">')
    .replace(/<h2 style="[^"]*">/, '<h2 class="online-story__title">')
    .replace(/<p style="[^"]*">(?=Помимо очного обучения)/, '<p class="online-story__intro">')
    .replace('<figure class="online-photo">', '<figure class="online-photo online-story__photo">')
    .replace('<div class="online-grid">', '<div class="online-grid online-story__modes">')
    .replace(/<div class="oitem">/g, () => {
      const format = formatCount++ === 0 ? 'in-person' : 'online'
      return `<div class="oitem online-story__mode" data-learning-format="${format}">`
    })
  if (formatCount !== 2) throw new Error(`Expected 2 online learning formats, received ${formatCount}`)
  return decorated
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

function decoratePricingSection(markup) {
  let benefitCount = 0
  let decorated = markup
    .replace('<div class="wrap">', '<div class="wrap pricing-story">')
    .replace('<div class="sec-head">', '<div class="sec-head pricing-story__intro">')
    .replace('<div class="pgrid" id="paymentBenefits" style="max-width:880px;margin:0 auto 32px">', '<div class="pricing-story__benefits" id="paymentBenefits" role="group" aria-label="Дополнительные условия оплаты">')
    .replace('<div class="box-switch">', '<div class="box-switch pricing-story__switch" role="group" aria-label="Выбор коробки передач">')
    .replace('<div class="prices">', '<div class="prices pricing-story__offers">')
    .replace('<div class="starts starts-wide" id="startsPrice"', '<div class="starts starts-wide pricing-story__starts" id="startsPrice"')
    .replace('<p class="price-note">', '<p class="price-note pricing-story__note">')
  decorated = decorated
    .replace(/<button id="btnAKPP"[^>]*>[\s\S]*?<\/button>/, '<button id="btnAKPP" type="button" aria-pressed="false"><span class="pricing-story__choice-name">Автомат</span><span class="pricing-story__choice-detail">АКПП · автоматическая коробка передач</span></button>')
    .replace(/<button id="btnMKPP"[^>]*>[\s\S]*?<\/button>/, '<button id="btnMKPP" type="button" aria-pressed="false"><span class="pricing-story__choice-name">Механика</span><span class="pricing-story__choice-detail">МКПП · механическая коробка передач</span></button>')

  decorated = decorated.replace(/<div class="pay-callout">[\s\S]*?<b>([\s\S]*?)<\/b><span>([\s\S]*?)<\/span>[\s\S]*?<\/div>\s*<\/div>/, (_, title, body) => {
    benefitCount += 1
    return `<div class="pay-callout price-faq" data-price-faq><button class="price-faq__summary" data-price-faq-trigger type="button" aria-expanded="false" aria-controls="pricing-benefit-${benefitCount}"><span class="price-faq__icon price-faq__icon--currency" aria-hidden="true">₽</span><span class="price-faq__title" role="heading" aria-level="3">${title}</span><span class="price-faq__chevron" aria-hidden="true"></span></button><div class="price-faq__body" data-price-faq-panel id="pricing-benefit-${benefitCount}" aria-hidden="true" inert><p>${body}</p></div></div>`
  })
  decorated = decorated.replace(/<div class="pitem">\s*(<svg[\s\S]*?<\/svg>)\s*<div><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><\/div>\s*<\/div>/g, (_, icon, title, body) => {
    benefitCount += 1
    return `<div class="pitem price-faq" data-price-faq><button class="price-faq__summary" data-price-faq-trigger type="button" aria-expanded="false" aria-controls="pricing-benefit-${benefitCount}"><span class="price-faq__icon" aria-hidden="true">${icon}</span><span class="price-faq__title" role="heading" aria-level="3">${title}</span><span class="price-faq__chevron" aria-hidden="true"></span></button><div class="price-faq__body" data-price-faq-panel id="pricing-benefit-${benefitCount}" aria-hidden="true" inert><p>${body}</p></div></div>`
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
  const support = `<div class="pricing-story__support">${installment.element}${benefits.element}${note.element}<a class="pricing-story__advice-link" href="/sovety/">Советы начинающим <span aria-hidden="true">↗</span></a></div>`
  const selectorArea = `<div class="pricing-story__selector-area">${switcher.element}<div class="pricing-story__offers-reveal">${offers.element}</div></div>`
  const ordered = `${intro.element}${selectorArea}${support}`
  return decorated.replace(wrapper.element, `<div class="wrap pricing-story">${ordered}</div>`)
}

function decorateTeamSection(markup) {
  const profileIds = ['ilya', 'dmitry', 'maxim', 'natalya', 'anastasia', 'anya']
  const founderCard = `<article class="team-founder" aria-labelledby="team-founder-name"><figure class="team-founder__photo"><img src="${founder.portrait}" alt="${founder.alt}" loading="lazy" decoding="async"><figcaption class="team-founder__caption"><div><span class="team-founder__role">${founder.role}</span><h3 id="team-founder-name">${founder.name}</h3></div><a class="team-founder__about" href="/o-shkole/"><span>О школе</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg></a></figcaption></figure></article>`
  let profileIndex = 0
  const decorated = markup
    .replace('class="sec patterned glow"', 'class="sec home-team"')
    .replace('<div class="team-grid">', `<div class="team-grid home-team__grid">${founderCard}`)
    .replace(/<div class="tcard">[\s\S]*?<\/div>\s*<\/div>/g, card => {
      const name = card.match(/<h3>([\s\S]*?)<\/h3>/)?.[1]?.replace(/<[^>]+>/g, '').trim()
      const id = profileIds[profileIndex]
      if (!name || !id) throw new Error('Unexpected team card while decorating #team')
      profileIndex += 1
      return card
        .replace('<div class="tcard">', `<article class="tcard home-team__person" data-team-card="${id}">`)
        .replace(/<h3>([\s\S]*?)<\/h3>(<div class="role">[\s\S]*?<\/div>)/, (_, heading, role) => `<div class="team-person__heading"><div class="team-person__identity"><h3>${heading}</h3>${role}</div><button class="team-bio-toggle" type="button" data-team-toggle data-team-name="${name}" aria-expanded="false" aria-controls="team-bio-${id}" aria-label="Показать описание ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg></button></div>`)
        .replace(/<p>([\s\S]*?)<\/p>\s*<\/div>\s*<\/div>\s*$/, `<p class="team-person__bio" id="team-bio-${id}" aria-hidden="true" inert>$1</p></div></article>`)
    })
  if (profileIndex !== profileIds.length) throw new Error(`Expected ${profileIds.length} source team profiles, received ${profileIndex}`)
  return decorated
}
function composeHomeHero(markup) {
  const scheduleMatch = markup.match(/\s*<div class="starts" id="startsHero"[\s\S]*?<\/div>/)
  const trustMatch = markup.match(/\s*<div class="trust-strip">[\s\S]*?<\/div>/)
  let hero = markup
    .replace(/\s*<a href="#quiz" class="start-pill"[\s\S]*?<\/a>/, '')
    .replace(/<span class="eyebrow h1-city">[\s\S]*?<\/span>\s*/, '')
    .replace('Автошкола со <em>', 'Автошкола со<br class="hero-title-break"> <em>')
    .replace(/\s*<div class="starts" id="startsHero"[\s\S]*?<\/div>/, '')
    .replace(/\s*<div class="trust-strip">[\s\S]*?<\/div>/, '')
  const schedule = scheduleMatch?.[0]?.trim()
  if (schedule) hero = hero.replace('</section>', `</section><div class="home-group-strip">${schedule}</div>`)
  const whyMarkup = trustMatch?.[0]?.trim()
    ? pochemu.replace('<div class="feats">', `<div class="home-trust-row">${trustMatch[0].trim()}</div><div class="feats">`)
    : pochemu
  const why = decorateWhySection(whyMarkup)
  return { hero, why }
}

export default function Page() {
  const root = useRef(null)
  const [surface, setSurface] = useState('dark')
  const [surfaceReady, setSurfaceReady] = useState(false)

  useEffect(() => {
    const page = root.current
    if (!page) return undefined
    if (window.location.hash === '#sovety') {
      window.location.replace('/sovety/' + window.location.hash)
      return undefined
    }
    const zones = [...page.querySelectorAll('[data-home-surface]')]
    let onlineObserver
    let motionObserver
    const motionTargets = [...page.querySelectorAll([
      '#etapy .sec-head',
      '#etapy .training-story__carousel',
      '#pochemu .home-trust-row',
      '#pochemu .sec-head',
      '#pochemu .why-card',
      '#ceny .pricing-story__support',
      '#ceny .pricing-story__selector-area',
      '#ceny .pricing-story__intro',
      '#otzyvy .reviews-head',
      '#otzyvy .review-card',
      '#otzyvy .review-pagination',
      '#final-cta > .wrap',
    ].join(', '))]
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && motionTargets.length) {
      const awaitingInitialVisibility = new Set(motionTargets)
      motionTargets.forEach(target => { target.dataset.motionReveal = 'true' })
      for (const selector of ['#pochemu .why-card', '#otzyvy .review-card']) {
        page.querySelectorAll(selector).forEach((target, index) => {
          target.style.setProperty('--motion-stagger-index', String(Math.min(index, 3)))
        })
      }
      motionObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const target = entry.target
          awaitingInitialVisibility.delete(target)
          const isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.12
          if (isVisible) target.dataset.motionVisible = 'true'
          else delete target.dataset.motionVisible
        }
        if (awaitingInitialVisibility.size === 0) page.dataset.motionReady = 'true'
      }, { threshold: [0, 0.12] })
      motionTargets.forEach(target => motionObserver.observe(target))
    }
    let surfaceFrame = null
    let lastScrollY = window.scrollY
    let activeZoneIndex = null
    const updateSurface = () => {
      surfaceFrame = null
      const center = window.innerHeight / 2
      const candidateIndex = zones.findIndex(zone => {
        const bounds = zone.getBoundingClientRect()
        return bounds.top <= center && bounds.bottom > center
      })
      let nextZoneIndex = candidateIndex
      if (activeZoneIndex !== null && candidateIndex >= 0 && candidateIndex !== activeZoneIndex) {
        const scrollDelta = window.scrollY - lastScrollY
        const hysteresis = window.innerHeight * 0.02
        const candidateBounds = zones[candidateIndex].getBoundingClientRect()
        if (scrollDelta > 0 && candidateIndex > activeZoneIndex && candidateBounds.top > center - hysteresis) {
          nextZoneIndex = activeZoneIndex
        } else if (scrollDelta < 0 && candidateIndex < activeZoneIndex && candidateBounds.bottom < center + hysteresis) {
          nextZoneIndex = activeZoneIndex
        }
      }
      lastScrollY = window.scrollY
      if (nextZoneIndex >= 0) {
        activeZoneIndex = nextZoneIndex
        const nextSurface = zones[activeZoneIndex].dataset.homeSurface
        setSurface(currentSurface => currentSurface === nextSurface ? currentSurface : nextSurface)
      }
      setSurfaceReady(true)
    }
    const scheduleSurfaceUpdate = () => {
      if (surfaceFrame === null) surfaceFrame = window.requestAnimationFrame(updateSurface)
    }
    updateSurface()
    window.addEventListener('scroll', scheduleSurfaceUpdate, { passive: true })
    window.addEventListener('resize', scheduleSurfaceUpdate)
    const whyHoverQuery = window.matchMedia?.('(min-width: 48rem) and (hover: hover) and (pointer: fine)')
    const whyClickQuery = window.matchMedia?.('(max-width: 64rem), (hover: none), (pointer: coarse)')
    const whyMotionQuery = window.matchMedia?.('(prefers-reduced-motion: no-preference)')
    const whyCards = [...page.querySelectorAll('#pochemu .why-card')]
    const whyCardAnimations = new WeakMap()
    const readCssTime = (element, property, fallback) => {
      const value = getComputedStyle(element).getPropertyValue(property).trim()
      const amount = Number.parseFloat(value)
      if (!Number.isFinite(amount)) return fallback
      return value.endsWith('ms') ? amount : value.endsWith('s') ? amount * 1000 : fallback
    }
    const animateContentShift = (elements, before, expanded, timing) => {
      const duration = readCssTime(timing.element, expanded ? timing.open : timing.close, expanded ? 820 : 360)
      const easing = expanded ? 'cubic-bezier(.2, .7, .25, 1)' : 'cubic-bezier(.4, 0, 1, 1)'
      return elements.flatMap(element => {
        const offset = before.get(element) - element.getBoundingClientRect().top
        if (Math.abs(offset) < 1) return []
        return [element.animate(
          [{ transform: `translateY(${offset}px)` }, { transform: 'translateY(0px)' }],
          { duration, easing },
        )]
      })
    }
    const animateWhyCard = (card, expanded) => {
      if ((card.dataset.whyExpanded === 'true') === expanded) return
      const elements = [card.querySelector('h3'), card.querySelector('p')].filter(Boolean)
      const before = new Map(elements.map(element => [element, element.getBoundingClientRect().top]))
      whyCardAnimations.get(card)?.forEach(animation => animation.cancel())
      if (expanded) card.dataset.whyExpanded = 'true'
      else delete card.dataset.whyExpanded
      const toggle = card.querySelector('[data-why-toggle]')
      const panel = card.querySelector('p')
      toggle?.setAttribute('aria-expanded', String(expanded))
      toggle?.setAttribute('aria-label', `${expanded ? 'Скрыть описание' : 'Показать описание'}: ${toggle.dataset.whyTitle}`)
      panel?.setAttribute('aria-hidden', String(!expanded))
      panel?.toggleAttribute('inert', !expanded)
      whyCardAnimations.set(card, whyMotionQuery?.matches ? animateContentShift(elements, before, expanded, {
        element: card,
        open: '--why-title-open-duration',
        close: '--why-title-close-duration',
      }) : [])
    }
    const resetWhyCards = () => {
      whyCards.forEach(card => {
        animateWhyCard(card, false)
      })
    }
    whyHoverQuery?.addEventListener('change', resetWhyCards)
    whyClickQuery?.addEventListener('change', resetWhyCards)
    const whyCardCleanup = whyCards.map(card => {
      const onPointerEnter = event => {
        if (!whyHoverQuery?.matches || whyClickQuery?.matches || event.pointerType === 'touch') return
        animateWhyCard(card, true)
      }
      const onPointerLeave = () => {
        if (!whyHoverQuery?.matches || whyClickQuery?.matches) return
        animateWhyCard(card, card.matches(':focus-within'))
      }
      const onFocusIn = () => { if (whyHoverQuery?.matches && !whyClickQuery?.matches) animateWhyCard(card, true) }
      const onFocusOut = event => {
        if (event.relatedTarget && card.contains(event.relatedTarget)) return
        animateWhyCard(card, card.matches(':hover') && whyHoverQuery?.matches && !whyClickQuery?.matches)
      }
      card.addEventListener('pointerenter', onPointerEnter)
      card.addEventListener('pointerleave', onPointerLeave)
      card.addEventListener('focusin', onFocusIn)
      card.addEventListener('focusout', onFocusOut)
      const toggle = card.querySelector('[data-why-toggle]')
      const onToggle = () => animateWhyCard(card, toggle.getAttribute('aria-expanded') !== 'true')
      toggle?.addEventListener('click', onToggle)
      return () => {
        card.removeEventListener('pointerenter', onPointerEnter)
        card.removeEventListener('pointerleave', onPointerLeave)
        card.removeEventListener('focusin', onFocusIn)
        card.removeEventListener('focusout', onFocusOut)
        toggle?.removeEventListener('click', onToggle)
        whyCardAnimations.get(card)?.forEach(animation => animation.cancel())
      }
    })
    const detachTrainingCarousel = attachTrainingCarousel(page.querySelector('#etapy .training-story__carousel'))
    const onlineStory = page.querySelector('#online .online-story')
    if (onlineStory) {
      if ('IntersectionObserver' in window) {
        onlineObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return
            onlineStory.classList.add('is-visible')
            onlineObserver.unobserve(onlineStory)
          })
        }, { threshold: 0.18 })
        onlineObserver.observe(onlineStory)
      } else onlineStory.classList.add('is-visible')
    }
    const pricingAccordions = [...page.querySelectorAll('#ceny [data-price-faq]')]
    const setPricingAccordionOpen = (accordion, open) => {
      const trigger = accordion.querySelector('[data-price-faq-trigger]')
      const panel = accordion.querySelector('[data-price-faq-panel]')
      if (!trigger || !panel) return
      accordion.classList.toggle('is-open', open)
      trigger.setAttribute('aria-expanded', String(open))
      panel.setAttribute('aria-hidden', String(!open))
      panel.toggleAttribute('inert', !open)
    }
    const togglePricingAccordion = event => {
      const current = event.currentTarget.closest('[data-price-faq]')
      const open = event.currentTarget.getAttribute('aria-expanded') !== 'true'
      pricingAccordions.forEach(accordion => setPricingAccordionOpen(accordion, open && accordion === current))
    }
    pricingAccordions.forEach(accordion => accordion.querySelector('[data-price-faq-trigger]')?.addEventListener('click', togglePricingAccordion))
    const teamMotionQuery = window.matchMedia?.('(prefers-reduced-motion: no-preference)')
    const teamHoverQuery = window.matchMedia?.('(min-width: 64.0625rem) and (hover: hover) and (pointer: fine)')
    const teamToggles = [...page.querySelectorAll('#team [data-team-toggle]')]
    const teamCards = [...page.querySelectorAll('#team [data-team-card]')]
    const teamCardAnimations = new WeakMap()
    const updateTeamCard = (card, updateState) => {
      if (!card) return
      const elements = [card.querySelector('h3'), card.querySelector('.role'), card.querySelector('.team-person__bio')].filter(Boolean)
      const before = new Map(elements.map(element => [element, element.getBoundingClientRect().top]))
      teamCardAnimations.get(card)?.forEach(animation => animation.cancel())
      updateState()
      const expanded = card.classList.contains('is-open') || card.classList.contains('is-hovered') || card.classList.contains('is-focus-revealed')
      card.classList.toggle('is-revealed', expanded)
      const panel = card.querySelector('.team-person__bio')
      panel?.setAttribute('aria-hidden', String(!expanded))
      panel?.toggleAttribute('inert', !expanded)
      const animations = teamMotionQuery?.matches ? animateContentShift(elements, before, expanded, {
        element: card,
        open: '--team-title-open-duration',
        close: '--team-title-close-duration',
      }) : []
      teamCardAnimations.set(card, animations)
    }
    const onTeamPointerEnter = event => {
      if (!teamHoverQuery?.matches || event.pointerType === 'touch') return
      updateTeamCard(event.currentTarget, () => event.currentTarget.classList.add('is-hovered'))
    }
    const onTeamPointerLeave = event => {
      if (!teamHoverQuery?.matches || event.pointerType === 'touch') return
      updateTeamCard(event.currentTarget, () => event.currentTarget.classList.remove('is-hovered'))
    }
    const resetTeamHover = () => {
      if (teamHoverQuery?.matches) return
      teamCards.forEach(card => {
        if (card.classList.contains('is-hovered')) {
          updateTeamCard(card, () => card.classList.remove('is-hovered'))
        }
      })
    }
    teamHoverQuery?.addEventListener('change', resetTeamHover)
    const onTeamFocusIn = event => {
      if (!event.target.matches(':focus-visible')) return
      updateTeamCard(event.currentTarget, () => event.currentTarget.classList.add('is-focus-revealed'))
    }
    const onTeamFocusOut = event => {
      if (event.relatedTarget && event.currentTarget.contains(event.relatedTarget)) return
      updateTeamCard(event.currentTarget, () => event.currentTarget.classList.remove('is-focus-revealed'))
    }
    teamCards.forEach(card => {
      card.addEventListener('pointerenter', onTeamPointerEnter)
      card.addEventListener('pointerleave', onTeamPointerLeave)
      card.addEventListener('focusin', onTeamFocusIn)
      card.addEventListener('focusout', onTeamFocusOut)
    })
    const toggleTeamBio = event => {
      const button = event.currentTarget
      const expanded = button.getAttribute('aria-expanded') === 'true'
      const card = button.closest('[data-team-card]')
      const nextExpanded = !expanded
      button.setAttribute('aria-expanded', String(nextExpanded))
      button.setAttribute('aria-label', `${nextExpanded ? 'Скрыть описание' : 'Показать описание'} ${button.dataset.teamName}`)
      updateTeamCard(card, () => {
        card.classList.toggle('is-open', nextExpanded)
        if (!nextExpanded) card.classList.remove('is-focus-revealed')
      })
    }
    teamToggles.forEach(button => button.addEventListener('click', toggleTeamBio))
    return () => {
      if (surfaceFrame !== null) window.cancelAnimationFrame(surfaceFrame)
      onlineObserver?.disconnect()
      motionObserver?.disconnect()
      delete page.dataset.motionReady
      motionTargets.forEach(target => {
        delete target.dataset.motionReveal
        delete target.dataset.motionVisible
        target.style.removeProperty('--motion-stagger-index')
      })
      whyCardCleanup.forEach(cleanup => cleanup())
      whyHoverQuery?.removeEventListener('change', resetWhyCards)
      whyClickQuery?.removeEventListener('change', resetWhyCards)
      window.removeEventListener('scroll', scheduleSurfaceUpdate)
      window.removeEventListener('resize', scheduleSurfaceUpdate)
      detachTrainingCarousel()
      pricingAccordions.forEach(accordion => accordion.querySelector('[data-price-faq-trigger]')?.removeEventListener('click', togglePricingAccordion))
      teamToggles.forEach(button => button.removeEventListener('click', toggleTeamBio))
      teamHoverQuery?.removeEventListener('change', resetTeamHover)
      teamCards.forEach(card => {
        card.removeEventListener('pointerenter', onTeamPointerEnter)
        card.removeEventListener('pointerleave', onTeamPointerLeave)
        card.removeEventListener('focusin', onTeamFocusIn)
        card.removeEventListener('focusout', onTeamFocusOut)
        teamCardAnimations.get(card)?.forEach(animation => animation.cancel())
      })
    }
  }, [])

  const { hero, why } = composeHomeHero(top)
  const training = decorateTrainingSection(etapy)
  const onlineStory = decorateOnlineSection(online)
  const priceStory = decoratePricingSection(ceny)
  const homeTeam = decorateTeamSection(team)
  return <div className="home-page source-page" data-surface={surface} data-surface-ready={surfaceReady ? 'true' : undefined} ref={root}>
    <div className="home-zone" data-home-surface="dark"><SourceSection html={hero} /><SourceSection html={why} /></div>
    <div className="home-zone" data-home-surface="light"><SourceSection html={training} className="home-training-story" /><SourceSection html={onlineStory} /><SourceSection html={priceStory} /></div>
    <div className="home-zone" data-home-surface="dark"><div id="comments"><SourceSection html={otzyvy} /></div><SourceSection html={homeTeam} /><SourceSection html={drug} /><SourceSection html={finalCta} /></div>
  </div>
}
