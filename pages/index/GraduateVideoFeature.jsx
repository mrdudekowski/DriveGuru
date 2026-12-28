import React, { useEffect, useRef, useState } from 'react'
import { graduateVideos } from '../../src/content/graduateVideos'
import './GraduateVideoFeature.css'
import { animateGraduateGallery } from './graduateGalleryMotion'

function Arrow({ direction }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7"><path d={direction === 'previous' ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'} /></svg>
}

export default function GraduateVideoFeature() {
  const rail = useRef(null)
  const galleryViewport = useRef(null)
  const motionController = useRef(null)
  const motionBusy = useRef(false)
  const mounted = useRef(false)
  const dialog = useRef(null)
  const player = useRef(null)
  const opener = useRef(null)
  const [ready, setReady] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [canPrevious, setCanPrevious] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const [selected, setSelected] = useState(null)
  const [failed, setFailed] = useState(false)
  const clip = selected === null ? null : graduateVideos[selected]
  const isOpen = selected !== null

  function measureRail() {
    const node = rail.current
    if (!node) return
    setCanPrevious(node.scrollLeft > 2)
    setCanNext(node.scrollLeft + node.clientWidth < node.scrollWidth - 2)
  }
  useEffect(() => {
    mounted.current = true
    setReady(true)
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measureRail) : null
    observer?.observe(rail.current)
    window.addEventListener('resize', measureRail)
    measureRail()
    return () => { mounted.current = false; motionController.current?.abort(); observer?.disconnect(); window.removeEventListener('resize', measureRail) }
  }, [])
  useEffect(() => { measureRail() }, [expanded])
  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!dialog.current.open) dialog.current.showModal()
    return () => { document.body.style.overflow = previousOverflow }
  }, [isOpen])

  async function toggleGallery() {
    if (motionBusy.current) return
    const next = !expanded
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canAnimate = !reducedMotion && Boolean(galleryViewport.current?.animate)
    setExpanded(next)
    motionController.current = new AbortController()
    motionBusy.current = canAnimate
    if (canAnimate) setAnimating(true)
    try {
      await animateGraduateGallery(galleryViewport.current, rail.current, next, { reducedMotion, signal: motionController.current.signal })
    } finally {
      motionBusy.current = false
      if (mounted.current) {
        if (canAnimate) setAnimating(false)
        measureRail()
      }
    }
  }

  function scrollRail(direction) {
    const node = rail.current
    node.scrollBy({ left: direction * node.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  function revealFocusedCard(event) {
    if (expanded || !event.target.matches(':focus-visible')) return
    const card = event.target.getBoundingClientRect()
    const bounds = event.currentTarget.getBoundingClientRect()
    if (card.left < bounds.left || card.right > bounds.right) {
      event.target.scrollIntoView?.({ block: 'nearest', inline: 'start', behavior: 'instant' })
    }
  }

  function openVideo(event, index) {
    // Keep links usable without JavaScript and with browser open-in-new-tab gestures.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current?.showModal) return
    event.preventDefault()
    opener.current = event.currentTarget
    setFailed(false)
    setSelected(index)
  }
  function finishClose() {
    player.current?.pause()
    setSelected(null)
    setFailed(false)
    opener.current?.focus({ preventScroll: true })
  }
  function closeVideo() {
    player.current?.pause()
    dialog.current?.close()
    finishClose()
  }
  function changeVideo(index) {
    player.current?.pause()
    setFailed(false)
    setSelected(index)
  }

  return <section className="graduate-videos" id="sдали" aria-labelledby="graduate-title">
    <div className="graduate-videos__inner">
      <header className="graduate-videos__header">
        <div><p className="graduate-videos__eyebrow">Результат обучения</p><h2 id="graduate-title">Наши <span>сдали на права</span></h2><p className="graduate-videos__intro">Первые эмоции после экзамена в ГАИ</p></div>
        <div className="graduate-videos__tools" hidden={!ready}>
          <button type="button" className="graduate-videos__all" aria-expanded={expanded} aria-controls="graduate-rail" disabled={animating} onClick={toggleGallery}>{expanded ? 'Свернуть видео' : <>Все видео <span>{graduateVideos.length}</span></>}</button>
          <button type="button" className="graduate-videos__arrow" aria-label="Предыдущие видео" aria-controls="graduate-rail" aria-hidden={expanded} tabIndex={expanded ? -1 : 0} disabled={expanded || animating || !canPrevious} onClick={() => scrollRail(-1)}><Arrow direction="previous" /></button>
          <button type="button" className="graduate-videos__arrow" aria-label="Следующие видео" aria-controls="graduate-rail" aria-hidden={expanded} tabIndex={expanded ? -1 : 0} disabled={expanded || animating || !canNext} onClick={() => scrollRail(1)}><Arrow direction="next" /></button>
        </div>
      </header>
      <div className="graduate-video-viewport" ref={galleryViewport} aria-busy={animating}>
      {/* data-expanded is owned by the motion controller, not the toggle state. */}
      <div className="graduate-video-rail" id="graduate-rail" data-expanded="false" ref={rail} onScroll={measureRail} onFocus={revealFocusedCard}>
        {graduateVideos.map((video, index) => <a key={video.id} className="graduate-video-card" href={video.src} aria-label={video.label} onClick={event => openVideo(event, index)}>
          <img src={video.poster} alt="" width="510" height="680" loading="lazy" decoding="async" />
          <span className="graduate-video-card__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
          <span className="graduate-video-card__duration" aria-hidden="true">{video.duration}</span>
          <span className="graduate-video-card__caption" aria-hidden="true">{video.caption[0]}<br /><strong>{video.caption[1]}</strong></span>
        </a>)}
      </div>
      </div>
      <footer className="graduate-videos__footer"><p>Тебе тоже такое снимем, когда сдашь</p><a className="button-primary" href="/kontakty/#request">Записаться на обучение <span aria-hidden="true">↗</span></a></footer>
    </div>
    <dialog className="graduate-player" ref={dialog} aria-labelledby="graduate-player-title" onClose={finishClose} onCancel={event => { event.preventDefault(); closeVideo() }} onClick={event => { if (event.target === event.currentTarget) closeVideo() }}>
      {clip && <div className="graduate-player__content">
        <header><h2 id="graduate-player-title">{clip.title}</h2><button autoFocus type="button" aria-label="Закрыть видео" onClick={closeVideo}>×</button></header>
        <video ref={player} key={clip.id} src={clip.src} poster={clip.poster} controls autoPlay playsInline preload="metadata" aria-label={clip.title} onError={() => setFailed(true)} />
        {failed && <p className="graduate-player__error" role="alert">Не удалось загрузить видео. <a href={clip.src}>Открыть файл</a></p>}
        <footer><button type="button" aria-label="Предыдущее видео" disabled={selected === 0} onClick={() => changeVideo(selected - 1)}><Arrow direction="previous" /></button><span aria-live="polite">{selected + 1} / {graduateVideos.length}</span><button type="button" aria-label="Следующее видео" disabled={selected === graduateVideos.length - 1} onClick={() => changeVideo(selected + 1)}><Arrow direction="next" /></button></footer>
      </div>}
    </dialog>
  </section>
}
