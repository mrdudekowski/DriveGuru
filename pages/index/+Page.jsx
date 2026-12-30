import React, { useEffect, useRef } from 'react'
import SourceSection from '../../src/components/SourceSection'
import { attachTrainingCarousel } from './trainingCarousel.js'
import { attachTeamCarousel } from './teamCarousel.js'
import GraduateVideoFeature from './GraduateVideoFeature'
import top from '../../src/content/source-sections/top.html?raw'
import pochemu from '../../src/content/source-sections/pochemu.html?raw'
import etapy from '../../src/content/source-sections/etapy.html?raw'
import online from '../../src/content/source-sections/online.html?raw'
import PricingSection from './PricingSection'
import team from '../../src/content/source-sections/team.html?raw'
import { founder } from '../../src/content/brand'
import { formatAmount, programs } from '../../src/content/prices'
import drug from '../../src/content/source-sections/drug.html?raw'
import finalCta from '../../src/content/source-sections/final-cta.html?raw'
import './HomeHero.css'
import './MobileHero.css'
import './ReferralBanner.css'
import './HomeTeam.css'
import './WhySection.css'
import './TrainingStory.css'
import './OnlineStory.css'
import './PriceSection.css'
import './TrialDriveFeature.css'
import ContractBanner from './ContractBanner'
import './MobileSections.css'

function responsiveWebp(src, sizes, deferred = false) {
  const base = src.slice(0, -4)
  const candidates = [480, 960, 1640].map(width => `${base}-${width}.webp ${width}w`).join(', ')
  const prefix = deferred ? 'data-' : ''
  return `sizes="${sizes}" ${prefix}srcset="${candidates}" ${prefix}src="${base}-960.webp"`
}

function decorateWhySection(markup) {
  const imagePaths = [
    '/assets/images/generated/why/why-vyacheslav-coast-composite-16x9.png',
    '/assets/images/generated/why/why-vladivostok-bridge.webp',
    '/assets/images/generated/why/why-practice-ground.webp',
    '/assets/images/generated/why/why-first-aid-training.webp',
    '/assets/images/generated/why/why-car-keys.webp',
    '/assets/images/generated/why/why-guru-nearby-phone-console-1x1.webp',
    '/assets/images/generated/why/why-schedule-calendar-highlighted.png',
  ]
  const names = ['instructors', 'district', 'practice', 'first-aid', 'rental', 'guru', 'schedule']
  let index = 0
  const decorated = markup
    .replace('<div class="feats">', '<div class="feats why-bento">')
    .replace(/<div class="feat">/g, opening => {
      const slot = index++
      if (slot >= names.length) throw new Error('Unexpected extra source benefit in #pochemu')
      const path = imagePaths[slot]
      const source = path.endsWith('.png')
        ? responsiveWebp(path, slot === 0 ? '(max-width: 767px) 100vw, 50vw' : '(max-width: 767px) 100vw, 28vw')
        : `src="${path}"`
      const media = imagePaths[slot]
        ? `<figure class="why-card__media" aria-hidden="true"><img ${source} alt="" loading="lazy" decoding="async"></figure>`
        : '<figure class="why-card__media why-card__media--clock" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="47"/><path d="M60 30v31l22 13"/><path d="M60 7v9M113 60h-9M60 113v-9M7 60h9"/></svg></figure>'
      const message = names[slot] === 'guru' ? '<span class="why-card__message" aria-hidden="true">Мы на связи</span>' : ''
      return `${opening.replace('class="feat"', `class="feat why-card why-card--${names[slot]}"`)}${media}${message}`
    })
  let headingIndex = 0
  const withToggles = decorated.replace(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g, (_, title, description) => {
    const slot = headingIndex++
    const id = `why-copy-${names[slot]}`
    const plainTitle = title.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()
    return `<div class="why-card__copy"><h3><span>${title}</span><button class="why-card__toggle" type="button" data-why-toggle data-why-title="${plainTitle}" aria-expanded="false" aria-controls="${id}" aria-label="Показать описание: ${plainTitle}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg></button></h3><p id="${id}" aria-hidden="true" inert>${description}</p></div>`
  })
  if (index !== names.length) throw new Error(`Expected ${names.length} source benefits in #pochemu, received ${index}`)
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
    const path = imagePaths[slot]
    const source = path.endsWith('.png') ? responsiveWebp(path, '90vw', true) : `${active ? '' : 'data-'}src="${path}"`
    const content = sourceContent.replace(/<div class="eyebrow">\d+<\/div>/, '')
    return `<article class="training-story__slide${active ? ' is-active' : ''}" data-training-slide="${slot}" role="group" aria-roledescription="слайд" aria-label="Этап ${slot + 1} из ${sourceSteps.length}: ${title}" aria-hidden="${!active}"${active ? ' aria-current="step"' : ' inert'}><figure class="training-story__image"><img ${source} alt="" loading="lazy" decoding="async"></figure><div class="training-story__overlay">${content}</div></article>`
  }).join('')
  const progress = sourceSteps.map(([, sourceContent], slot) => {
    const title = sourceContent.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1]?.replace(/<[^>]+>/g, '').trim()
    return `<button class="training-story__progress-button" type="button" data-training-select="${slot}" aria-label="Показать этап: ${title}" aria-pressed="${slot === 0}"${slot === 0 ? ' aria-current="step"' : ''}><span class="training-story__progress-track"><span class="training-story__progress-fill"></span></span></button>`
  }).join('')
  return markup
    .replace('<div class="wrap">', '<div class="wrap training-story">')
    .replace('<ol class="feats training-steps">', '<div class="training-story__carousel" role="region" aria-label="Этапы обучения" aria-roledescription="карусель"><div class="training-story__slides">')
    .replace(/<li class="feat">[\s\S]*?<\/li>/g, () => '')
    .replace('<div class="training-story__slides">', `<div class="training-story__slides">${slides}`)
    .replace('</ol>', `<div class="training-story__controls"><div class="training-story__progress" aria-label="Этапы обучения">${progress}</div><div class="training-story__arrows"><button class="training-story__arrow" type="button" data-training-pause aria-label="Приостановить смену слайдов"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause-symbol" d="M8 5v14M16 5v14"/><path class="play-symbol" d="M7 4l12 8-12 8z"/></svg></button><button class="training-story__arrow" type="button" data-training-prev aria-label="Предыдущий этап"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5m0 0 7-7m-7 7 7 7"/></svg></button><button class="training-story__arrow" type="button" data-training-next aria-label="Следующий этап"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14m0 0-7-7m7 7-7 7"/></svg></button></div></div></div>`)
}

function decorateTeamSection(markup) {
  const profileIds = ['ilya', 'dmitry', 'maxim', 'natalya', 'anastasia', 'anna', 'irina']
  const profileNames = []
  const founderCard = `<article class="team-founder" aria-labelledby="team-founder-name">
    <figure class="team-founder__photo">
      <img src="${founder.portrait}" alt="${founder.alt}" loading="lazy" decoding="async">
      <a class="team-founder__about" href="/o-shkole/"><span>О школе</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg></a>
      <figcaption class="team-founder__caption">
        <h3 id="team-founder-name">${founder.name}</h3>
        <span class="team-founder__role">${founder.role}</span>
      </figcaption>
    </figure>
  </article>`
  let profileIndex = 0
  const decorated = markup
    .replace('class="sec patterned glow"', 'class="sec home-team"')
    .replace('<div class="team-grid">', `<div class="team-grid home-team__grid" id="home-team-profiles">${founderCard}`)
    .replace(/<div class="tcard">[\s\S]*?<\/div>\s*<\/div>/g, card => {
      const name = card.match(/<h3>([\s\S]*?)<\/h3>/)?.[1]?.replace(/<[^>]+>/g, '').trim()
      const id = profileIds[profileIndex]
      if (!name || !id) throw new Error('Unexpected team card while decorating #team')
      profileNames.push(name)
      profileIndex += 1
      return card
        .replace('<div class="tcard">', `<article class="tcard home-team__person" data-team-card="${id}"${profileIndex === 1 ? ' data-team-current' : ''} tabindex="0">`)
        .replace(/<h3>([\s\S]*?)<\/h3>(<div class="role">[\s\S]*?<\/div>)/, (_, heading, role) => `<button class="team-bio-toggle" type="button" data-team-toggle data-team-name="${name}" aria-expanded="false" aria-controls="team-bio-${id}" aria-label="Показать описание ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg></button><div class="team-person__copy"><div class="team-person__heading"><div class="team-person__identity"><h3>${heading}</h3>${role}</div></div>`)
        .replace(/<p>([\s\S]*?)<\/p>\s*<\/div>\s*<\/div>\s*$/, `<div class="team-person__details" inert><p class="team-person__bio" id="team-bio-${id}" aria-hidden="true" inert>$1</p></div></div></div></article>`)
    })
  if (profileIndex !== profileIds.length) throw new Error(`Expected ${profileIds.length} source team profiles, received ${profileIndex}`)
  const controls = `<div class="home-team__carousel-controls" role="group" aria-label="Перелистывание команды">
    ${profileNames.map((name, index) => `<button type="button" data-team-select="${index}" aria-controls="home-team-profiles" aria-label="${name}, ${index + 1} из ${profileIds.length}" aria-pressed="${index === 0}"></button>`).join('')}
  </div>`
  return decorated.replace(/(<\/article>\s*<\/div>)(\s*<\/div>\s*<\/section>)/, `$1${controls}$2`)
}
function composeHomeHero(markup) {
  const beginnerPrice = Math.min(programs.automatic.amount, programs.manual.amount)
  const scheduleMatch = markup.match(/\s*<div class="starts" id="startsHero"[\s\S]*?<\/div>/)
  const trustMatch = markup.match(/\s*<div class="trust-strip">[\s\S]*?<\/div>/)
  let hero = markup
    .replace(/\s*<a href="#quiz" class="start-pill"[\s\S]*?<\/a>/, '')
    .replace('Автошкола со <em>', 'Автошкола со<br class="hero-title-break"> <em>')
    .replace('<div class="hero-cta">', `<p class="hero-course-price">Курс с нуля от <strong>${formatAmount(beginnerPrice)}&nbsp;₽</strong></p>$&`)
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

// Each group owns its selection. A late blur or pointerleave must not close a newer card.
function exclusiveCards(render) {
  let active = null
  return (card, expanded) => {
    if (expanded) {
      if (active === card) return
      if (active) render(active, false)
      active = card
    } else {
      if (active !== card) return
      active = null
    }
    render(card, expanded)
  }
}

export default function Page() {
  const root = useRef(null)
  useEffect(() => {
    const page = root.current
    if (!page) return undefined
    function followLegacyHash() {
      if (['#sovet', '#sovety'].includes(window.location.hash)) window.location.replace('/sovety/')
      if (window.location.hash === '#comments') window.location.replace('#sдали')
    }
    followLegacyHash()
    if (window.location.hash === '#online' && window.scrollY === 0) {
      page.querySelector('#online')?.scrollIntoView({ behavior: 'instant' })
    }
    window.addEventListener('hashchange', followLegacyHash)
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
    const whyHoverQuery = window.matchMedia?.('(min-width: 48rem) and (hover: hover) and (pointer: fine)')
    const whyClickQuery = window.matchMedia?.('(max-width: 64rem), (hover: none), (pointer: coarse)')
    const whyCards = [...page.querySelectorAll('#pochemu .why-card')]
    // The mobile title travels exactly the space reserved for the description.
    const whySizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(entries => {
      for (const { target } of entries) {
        target.parentElement.style.setProperty('--why-description-height', target.offsetHeight + 'px')
      }
    })
    const setWhyCardExpanded = exclusiveCards((card, expanded) => {
      if (expanded) card.dataset.whyExpanded = 'true'
      else delete card.dataset.whyExpanded
      const toggle = card.querySelector('[data-why-toggle]')
      const panel = card.querySelector('p')
      toggle?.setAttribute('aria-expanded', String(expanded))
      toggle?.setAttribute('aria-label', `${expanded ? 'Скрыть описание' : 'Показать описание'}: ${toggle.dataset.whyTitle}`)
      panel?.setAttribute('aria-hidden', String(!expanded))
      panel?.toggleAttribute('inert', !expanded)
    })
    const resetWhyCards = () => {
      whyCards.forEach(card => {
        setWhyCardExpanded(card, false)
      })
    }
    whyHoverQuery?.addEventListener('change', resetWhyCards)
    whyClickQuery?.addEventListener('change', resetWhyCards)
    const whyCardCleanup = whyCards.map(card => {
      whySizes?.observe(card.querySelector('p'))
      const onPointerEnter = event => {
        if (!whyHoverQuery?.matches || whyClickQuery?.matches || event.pointerType === 'touch') return
        setWhyCardExpanded(card, true)
      }
      const onPointerLeave = () => {
        if (!whyHoverQuery?.matches || whyClickQuery?.matches) return
        if (!card.matches(':focus-within')) setWhyCardExpanded(card, false)
      }
      const onFocusIn = () => { if (whyHoverQuery?.matches && !whyClickQuery?.matches) setWhyCardExpanded(card, true) }
      const onFocusOut = event => {
        if (event.relatedTarget && card.contains(event.relatedTarget)) return
        if (whyHoverQuery?.matches && !whyClickQuery?.matches && !card.matches(':hover')) setWhyCardExpanded(card, false)
      }
      card.addEventListener('pointerenter', onPointerEnter)
      card.addEventListener('pointerleave', onPointerLeave)
      card.addEventListener('focusin', onFocusIn)
      card.addEventListener('focusout', onFocusOut)
      const toggle = card.querySelector('[data-why-toggle]')
      const onToggle = () => setWhyCardExpanded(card, toggle.getAttribute('aria-expanded') !== 'true')
      toggle?.addEventListener('click', onToggle)
      return () => {
        card.removeEventListener('pointerenter', onPointerEnter)
        card.removeEventListener('pointerleave', onPointerLeave)
        card.removeEventListener('focusin', onFocusIn)
        card.removeEventListener('focusout', onFocusOut)
        toggle?.removeEventListener('click', onToggle)
      }
    })
    const detachTrainingCarousel = attachTrainingCarousel(page.querySelector('#etapy .training-story__carousel'))
    const teamHoverQuery = window.matchMedia?.('(min-width: 64.0625rem) and (hover: hover) and (pointer: fine)')
    const teamToggles = [...page.querySelectorAll('#team [data-team-toggle]')]
    const teamCards = [...page.querySelectorAll('#team [data-team-card]')]
    // Measure only when copy wraps or fonts change, never on pointer movement.
    const teamSizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(entries => {
      for (const { target } of entries) {
        target.closest('[data-team-card]').style.setProperty('--team-details-height', target.offsetHeight + 'px')
      }
    })
    const setTeamCardExpanded = exclusiveCards((card, expanded) => {
      if (!expanded) card.classList.remove('is-open', 'is-hovered', 'is-focus-revealed')
      card.classList.add('has-interacted')
      card.classList.toggle('is-revealed', expanded)
      const button = card.querySelector('[data-team-toggle]')
      button.setAttribute('aria-expanded', String(expanded))
      button.setAttribute('aria-label', `${expanded ? 'Скрыть описание' : 'Показать описание'} ${button.dataset.teamName}`)
      card.querySelector('.team-person__details').toggleAttribute('inert', !expanded)
      const panel = card.querySelector('.team-person__bio')
      panel?.setAttribute('aria-hidden', String(!expanded))
      panel?.toggleAttribute('inert', !expanded)
    })
    const setTeamState = (card, reason, enabled) => {
      card.classList.toggle(reason, enabled)
      setTeamCardExpanded(card, card.matches('.is-open, .is-hovered, .is-focus-revealed'))
    }
    const onTeamPointerEnter = event => {
      if (!teamHoverQuery?.matches || event.pointerType === 'touch') return
      setTeamState(event.currentTarget, 'is-hovered', true)
    }
    const onTeamPointerLeave = event => {
      if (!teamHoverQuery?.matches || event.pointerType === 'touch') return
      setTeamState(event.currentTarget, 'is-hovered', false)
    }
    const resetTeamHover = () => {
      if (teamHoverQuery?.matches) return
      teamCards.forEach(card => {
        if (card.classList.contains('is-hovered')) {
          setTeamState(card, 'is-hovered', false)
        }
      })
    }
    teamHoverQuery?.addEventListener('change', resetTeamHover)
    const onTeamFocusIn = event => {
      if (event.target !== event.currentTarget || !event.target.matches(':focus-visible')) return
      setTeamState(event.currentTarget, 'is-focus-revealed', true)
    }
    const onTeamFocusOut = event => {
      if (event.relatedTarget && event.currentTarget.contains(event.relatedTarget)) return
      setTeamState(event.currentTarget, 'is-focus-revealed', false)
    }
    teamCards.forEach(card => {
      const details = card.querySelector('.team-person__details')
      if (teamSizes) teamSizes.observe(details)
      else card.style.setProperty('--team-details-height', details.offsetHeight + 'px')
      card.addEventListener('pointerenter', onTeamPointerEnter)
      card.addEventListener('pointerleave', onTeamPointerLeave)
      card.addEventListener('focusin', onTeamFocusIn)
      card.addEventListener('focusout', onTeamFocusOut)
    })
    const toggleTeamBio = event => {
      const button = event.currentTarget
      const expanded = button.getAttribute('aria-expanded') === 'true'
      const card = button.closest('[data-team-card]')
      if (expanded) setTeamCardExpanded(card, false)
      else setTeamState(card, 'is-open', true)
    }
    teamToggles.forEach(button => button.addEventListener('click', toggleTeamBio))
    const detachTeamCarousel = attachTeamCarousel(page.querySelector('#team'), (card, expanded) => {
      if (expanded) setTeamState(card, 'is-open', true)
      else setTeamCardExpanded(card, false)
    })
    return () => {
      window.removeEventListener('hashchange', followLegacyHash)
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
      detachTrainingCarousel()
      detachTeamCarousel()
      teamToggles.forEach(button => button.removeEventListener('click', toggleTeamBio))
      whySizes?.disconnect()
      teamSizes?.disconnect()
      teamHoverQuery?.removeEventListener('change', resetTeamHover)
      teamCards.forEach(card => {
        card.removeEventListener('pointerenter', onTeamPointerEnter)
        card.removeEventListener('pointerleave', onTeamPointerLeave)
        card.removeEventListener('focusin', onTeamFocusIn)
        card.removeEventListener('focusout', onTeamFocusOut)
      })
    }
  }, [])

  const { hero, why } = composeHomeHero(top)
  const training = decorateTrainingSection(etapy)
  const homeTeam = decorateTeamSection(team)
  return <div className="home-page source-page" ref={root}>
    <div className="home-zone" data-home-surface="dark">
      <SourceSection html={hero} />
      <section className="home-trial-drive" aria-labelledby="trial-drive-title">
        <div className="home-trial-drive__copy">
          <p className="home-eyebrow">Попробуй за рулём</p>
          <h2 id="trial-drive-title">Первое занятие с Гуру</h2>
          <p><span className="trial-terms">60 минут на закрытом автодроме — <span>1 000 ₽</span>.</span> Познакомишься с инструктором и попробуешь управлять машиной. Если решишь идти на курс, эта сумма засчитывается в стоимость обучения.</p>
        </div>
        <a className="btn btn-primary button-primary" href="/kontakty/?service=trial-drive#request" aria-label="Записаться на пробное вождение">
          <span>Записаться на пробное<span className="trial-label-end"> вождение</span></span> <span aria-hidden="true">→</span>
        </a>
      </section>
      <SourceSection html={why} />
    </div>
    <div className="home-zone" data-home-surface="light"><SourceSection html={training} className="home-training-story" /><SourceSection html={online} /></div>
    <div className="home-zone" data-home-surface="dark"><GraduateVideoFeature /></div>
    <div className="home-zone" data-home-surface="light"><PricingSection /><ContractBanner /></div>
    <div className="home-zone" data-home-surface="dark"><SourceSection html={homeTeam} /><SourceSection html={finalCta} /><SourceSection html={drug} /></div>
  </div>
}
