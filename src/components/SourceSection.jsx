import React, { useEffect, useRef } from 'react'
import { attachSourceInteractions } from '../features/quiz/sourceInteractions'
import '../content/source-sections/SourceContent.css'

const fragmentTargets = {
  quiz: '/stoimost/#ceny', ceny: '/stoimost/#ceny', osnovatel: '/o-shkole/#osnovatel',
  prokat: '/prokat/#prokat', etapy: '/obuchenie/#etapy', online: '/obuchenie/#online',
  adresa: '/kontakty/#adresa', uslugi: '/stoimost/',
}

function migrateSourceMarkup(markup) {
  return markup.replace(/\b(href|src|poster|data-src)=(['"])(.*?)\2/g, (match, attribute, quote, raw) => {
    let url = raw
    if (attribute === 'href' && url.startsWith('#')) {
      const fragment = url.slice(1)
      url = fragmentTargets[fragment] || `/${url}`
      if (url.startsWith('/#')) url = import.meta.env.BASE_URL + url.slice(1)
    } else if (attribute === 'href' && url === 'licenziya.pdf') {
      url = '/licenziya.pdf'
    } else if (attribute === 'href' && url === 'politika.html') {
      url = '/politika.html'
    } else if (/^assets\//.test(url)) {
      url = import.meta.env.BASE_URL + url
    }
    return `${attribute}=${quote}${url}${quote}`
  })
}

function addHeadingRoleClass(attributes, roleClass) {
  const classAttribute = attributes.match(/\sclass=(["'])(.*?)\1/)
  if (!classAttribute) return `${attributes} class="${roleClass}"`
  const existingClasses = classAttribute[2]
  const nextClasses = existingClasses.split(/\s+/).includes(roleClass) ? existingClasses : `${existingClasses} ${roleClass}`
  return attributes.replace(classAttribute[0], ` class=${classAttribute[1]}${nextClasses}${classAttribute[1]}`)
}

function applyHeadingPlan(markup, headingPlan) {
  if (!headingPlan) return markup
  const plans = {
    'training-lead': [[2, 1, 'source-heading--preserve-h2', 1], [3, 2, 'source-heading--preserve-h3', 3]],
    'school-lead': [[2, 1, 'source-heading--preserve-h2', 1], [3, 2, 'source-heading--preserve-h3', 5]],
    'rental-lead': [[2, 1, 'source-heading--preserve-h2', 1], [3, 2, 'source-heading--preserve-h3', 3]],
    'contacts-lead': [[2, 1, 'source-heading--preserve-h2', 1], [3, 2, 'source-heading--preserve-h3', 1]],
    'cost-quiz': [[2, 1, 'source-heading--preserve-h2', 1], [4, 2, 'source-heading--preserve-h4', 1]],
    'pricing-story': [[2, 1, 'source-heading--preserve-h2', 1], [3, 2, 'source-heading--preserve-h3', 2]],
    'pricing': [[2, 1, 'source-heading--preserve-h2', 1], [3, 2, 'source-heading--preserve-h3', 4]],
  }
  const steps = plans[headingPlan]
  if (!steps) throw new Error(`Unknown source heading plan: ${headingPlan}`)
  return steps.reduce((result, [from, to, roleClass, expected]) => {
    const pattern = new RegExp(`<h${from}(?=\\s|>)([^>]*)>([\\s\\S]*?)<\\/h${from}>`, 'g')
    let count = 0
    const transformed = result.replace(pattern, (_match, attributes, innerMarkup) => {
      count += 1
      return `<h${to}${addHeadingRoleClass(attributes || '', roleClass)}>${innerMarkup}</h${to}>`
    })
    if (count !== expected) throw new Error(`Heading plan ${headingPlan}: expected ${expected} h${from}, found ${count}`)
    return transformed
  }, markup)
}
export default function SourceSection({ html, className = '', headingPlan }) {
  const root = useRef(null)
  useEffect(() => {
    const element = root.current
    if (!element) return undefined
    const detachInteractions = attachSourceInteractions(element)

    const carousel = element.querySelector('.review-carousel')
    const track = carousel?.querySelector('.review-track')
    const originals = [...(track?.querySelectorAll('.review-card:not([data-clone])') || [])]
    const cloneCount = Math.min(4, originals.length)
    const makeClone = card => {
      const clone = card.cloneNode(true)
      clone.dataset.clone = 'true'
      clone.setAttribute('aria-hidden', 'true')
      clone.removeAttribute('aria-current')
      const cloneVideo = clone.querySelector('video')
      if (cloneVideo) cloneVideo.tabIndex = -1
      const cloneSoundButton = clone.querySelector('.review-sound')
      if (cloneSoundButton) cloneSoundButton.tabIndex = -1
      cloneVideo?.removeAttribute('src')
      if (cloneVideo) delete cloneVideo.dataset.activeSrc
      return clone
    }
    if (track && originals.length > 1 && !track.querySelector('[data-clone]')) {
      track.prepend(...originals.slice(-cloneCount).map(makeClone))
      track.append(...originals.slice(0, cloneCount).map(makeClone))
    }
    const cards = [...(track?.querySelectorAll('.review-card') || [])]
    const allVideos = cards.map(card => card.querySelector('video')).filter(Boolean)
    const fill = carousel?.querySelector('.review-pagination__fill')
    const progress = carousel?.querySelector('.review-pagination')
    let activeIndex = 0
    let playingIndex = null
    let playingVideo = null
    let soundEnabled = false
    let soundPreferenceSet = false
    let isVisible = false
    let scrollTimer
    let suppressScroll = false

    const cardForIndex = index => originals[index]
    const videoForIndex = index => cardForIndex(index)?.querySelector('video')
    const setSound = (enabled, remember = false) => {
      soundEnabled = Boolean(enabled)
      if (remember) soundPreferenceSet = true
      allVideos.forEach(item => { item.muted = !soundEnabled })
      cards.forEach(card => {
        const button = card.querySelector('.review-sound')
        if (!button) return
        button.setAttribute('aria-pressed', String(soundEnabled))
        button.setAttribute('aria-label', soundEnabled ? 'Выключить звук' : 'Включить звук')
        const label = button.querySelector('span')
        if (label) label.textContent = soundEnabled ? 'Выключить звук' : 'Включить звук'
      })
    }
    const syncProgress = () => {
      if (!fill || !progress || !originals.length) return
      const activeVideo = playingVideo ?? videoForIndex(activeIndex)
      const fraction = activeVideo && Number.isFinite(activeVideo.duration) && activeVideo.duration > 0
        ? Math.max(0, Math.min(1, activeVideo.currentTime / activeVideo.duration))
        : 0
      const value = (((playingIndex ?? activeIndex) + fraction) / originals.length) * 100
      fill.style.width = `${value}%`
      progress.setAttribute('aria-valuenow', String(Math.round(value)))
    }
    const setActiveIndex = index => {
      activeIndex = (index + originals.length) % originals.length
      originals.forEach(card => {
        if (Number(card.dataset.index) === activeIndex) card.setAttribute('aria-current', 'true')
        else card.removeAttribute('aria-current')
      })
      syncProgress()
    }
    const scrollToIndex = (index, direction = 1) => {
      if (!track || originals.length < 2) return
      let target = cardForIndex(index)
      const clones = [...track.querySelectorAll('.review-card[data-clone]')]
      const rightClones = clones.filter(card => Number(card.dataset.index) < cloneCount)
      const leftClones = clones.filter(card => Number(card.dataset.index) >= originals.length - cloneCount)
      if (index === 0 && direction > 0) target = rightClones.find(card => Number(card.dataset.index) === 0) || target
      if (index === originals.length - 1 && direction < 0) target = leftClones.find(card => Number(card.dataset.index) === index) || target
      if (!target) return
      const left = target.offsetLeft - track.offsetLeft
      if (typeof track.scrollTo === 'function') track.scrollTo({ left, behavior: 'smooth' })
      else track.scrollLeft = left
    }
    const startReview = (index, options = {}) => {
      if (!track || !originals.length) return
      const nextIndex = (index + originals.length) % originals.length
      const sourceCard = cardForIndex(nextIndex)
      const targetCard = Number(options.card?.dataset.index) === nextIndex ? options.card : sourceCard
      const nextVideo = targetCard?.querySelector('video')
      if (!nextVideo) return
      playingVideo = null
      playingIndex = null
      allVideos.forEach(item => { if (!item.paused) item.pause() })
      setActiveIndex(nextIndex)
      if (Object.hasOwn(options, 'sound')) setSound(options.sound)
      else setSound(soundEnabled)
      const sourceVideo = sourceCard.querySelector('video')
      const nextSrc = sourceVideo.dataset.src
      const nextPoster = sourceVideo.poster
      if (nextVideo.dataset.activeSrc !== nextSrc) {
        nextVideo.removeAttribute('src')
        nextVideo.src = nextSrc
        nextVideo.poster = nextPoster
        nextVideo.dataset.activeSrc = nextSrc
        nextVideo.load()
      }
      nextVideo.preload = 'auto'
      playingIndex = nextIndex
      playingVideo = nextVideo
      carousel.classList.add('loading')
      const play = nextVideo.play()
      if (play?.then) play.then(() => {
        carousel.classList.remove('loading')
        carousel.classList.add('playing')
      }).catch(() => {
        carousel.classList.remove('playing', 'loading')
      })
      syncProgress()
    }
    const onClick = event => {
      const sound = event.target.closest('.review-sound')
      const card = event.target.closest('.review-card')
      if (!card || !carousel?.contains(card)) return
      const index = Number(card.dataset.index)
      const cardVideo = card.querySelector('video')
      if (sound) {
        setSound(!soundEnabled, true)
        return
      }
      if (cardVideo.paused) startReview(index, { sound: soundPreferenceSet ? soundEnabled : true, card })
      else cardVideo.pause()
    }
    const onKeyDown = event => {
      if (event.target !== track || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? originals.length - 1
        : (activeIndex + (event.key === 'ArrowRight' ? 1 : -1) + originals.length) % originals.length
      const direction = next === 0 && activeIndex === originals.length - 1 ? 1
        : next === originals.length - 1 && activeIndex === 0 ? -1
          : next >= activeIndex ? 1 : -1
      scrollToIndex(next, direction)
    }
    const normalizeAndSelect = () => {
      if (!track || !originals.length || suppressScroll) return
      const normalizeScrollPosition = left => {
        const previousBehavior = track.style.scrollBehavior
        track.style.scrollBehavior = 'auto'
        track.scrollLeft = left
        window.requestAnimationFrame(() => {
          track.style.scrollBehavior = previousBehavior
          suppressScroll = false
        })
      }
      const firstOriginal = originals[0]
      const lastOriginal = originals.at(-1)
      const rightFirstClone = [...track.querySelectorAll('.review-card[data-clone]')].find(card => Number(card.dataset.index) === 0 && card.offsetLeft > lastOriginal.offsetLeft)
      const loopWidth = rightFirstClone ? rightFirstClone.offsetLeft - firstOriginal.offsetLeft : 0
      if (rightFirstClone && track.scrollLeft + track.offsetLeft >= rightFirstClone.offsetLeft && loopWidth) {
        suppressScroll = true
        normalizeScrollPosition(track.scrollLeft - loopWidth)
      } else if (track.scrollLeft + track.offsetLeft < firstOriginal.offsetLeft && loopWidth) {
        suppressScroll = true
        normalizeScrollPosition(track.scrollLeft + loopWidth)
      }
      const trackLeft = track.getBoundingClientRect().left
      let nearest = originals[0]
      let distance = Infinity
      originals.forEach(card => {
        const nextDistance = Math.abs(card.getBoundingClientRect().left - trackLeft)
        if (nextDistance < distance) { nearest = card; distance = nextDistance }
      })
      const nextIndex = Number(nearest.dataset.index)
      if (nextIndex !== activeIndex) setActiveIndex(nextIndex)
    }
    const onScroll = () => {
      if (suppressScroll) return
      clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(normalizeAndSelect, 90)
    }
    const onTimeUpdate = event => { if (event.target === playingVideo) syncProgress() }
    const onEnded = event => {
      if (event.target !== playingVideo || !isVisible) return
      const nextIndex = (playingIndex + 1) % originals.length
      const nextCard = playingVideo.closest('.review-card')?.nextElementSibling
      const targetCard = nextCard?.classList.contains('review-card') && Number(nextCard.dataset.index) === nextIndex ? nextCard : undefined
      startReview(nextIndex, { sound: soundEnabled, card: targetCard })
    }
    const onPause = event => {
      if (event.target === playingVideo && !event.target.ended) carousel?.classList.remove('playing')
    }
    const onIntersection = entries => {
      const entry = entries.find(item => item.target === carousel)
      if (!entry) return
      isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.35
      if (!isVisible && playingVideo && !playingVideo.paused) {
        playingVideo.pause()
        playingIndex = null
        playingVideo = null
        setSound(false)
        soundPreferenceSet = false
        carousel.classList.remove('playing', 'loading')
      }
    }
    const observer = carousel && typeof window.IntersectionObserver === 'function'
      ? new window.IntersectionObserver(onIntersection, { threshold: [0, 0.35, 0.6] })
      : null

    if (track && originals.length > 1) {
      const firstOriginal = originals[0]
      track.scrollLeft = firstOriginal.offsetLeft - track.offsetLeft
    }
    element.addEventListener('click', onClick)
    track?.addEventListener('keydown', onKeyDown)
    track?.addEventListener('scroll', onScroll, { passive: true })
    allVideos.forEach(item => {
      item.addEventListener('timeupdate', onTimeUpdate)
      item.addEventListener('durationchange', onTimeUpdate)
      item.addEventListener('ended', onEnded)
      item.addEventListener('pause', onPause)
      item.muted = true
    })
    setActiveIndex(0)
    setSound(false)
    if (observer) observer.observe(carousel)
    else if (carousel) setActiveIndex(activeIndex)
    return () => {
      detachInteractions()
      element.removeEventListener('click', onClick)
      track?.removeEventListener('keydown', onKeyDown)
      track?.removeEventListener('scroll', onScroll)
      clearTimeout(scrollTimer)
      observer?.disconnect()
      allVideos.forEach(item => {
        item.removeEventListener('timeupdate', onTimeUpdate)
        item.removeEventListener('durationchange', onTimeUpdate)
        item.removeEventListener('ended', onEnded)
        item.removeEventListener('pause', onPause)
        item.pause()
      })
    }
  }, [html, headingPlan])

  const renderedMarkup = migrateSourceMarkup(applyHeadingPlan(html, headingPlan))
  return <div ref={root} className={`source-content ${className}`} dangerouslySetInnerHTML={{ __html: renderedMarkup }} />
}
