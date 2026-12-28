export const TRAINING_CAROUSEL_INTERVAL = 5000

export function getNextTrainingIndex(currentIndex, direction, stepCount) {
  const count = Number.isFinite(stepCount) && stepCount > 0 ? Math.floor(stepCount) : 0
  if (!count) return 0
  const current = Number.isFinite(currentIndex) ? Math.trunc(currentIndex) : 0
  const normalized = ((current % count) + count) % count
  const step = Number.isFinite(direction) ? Math.trunc(direction) : 0
  return ((normalized + step) % count + count) % count
}

export function attachTrainingCarousel(carousel, {
  interval = TRAINING_CAROUSEL_INTERVAL,
  documentRef = document,
  windowRef = window,
} = {}) {
  if (!carousel) return () => {}

  const slides = [...carousel.querySelectorAll('[data-training-slide]')]
  const selectors = [...carousel.querySelectorAll('[data-training-select]')]
  if (slides.length < 2) return () => {}

  const motionQuery = windowRef.matchMedia?.('(prefers-reduced-motion: reduce)')
  const Observer = windowRef.IntersectionObserver
  let reducedMotion = Boolean(motionQuery?.matches)
  const visibilityTarget = carousel.closest('#etapy') || carousel
  let carouselVisible = false
  let activeIndex = 0
  let paused = false
  const pause = carousel.querySelector('[data-training-pause]')
  const loadSlide = index => {
    const image = slides[index].querySelector('img[data-src]')
    if (!image) return
    if (image.dataset.srcset) image.srcset = image.dataset.srcset
    image.src = image.dataset.src
    image.removeAttribute('data-src')
    image.removeAttribute('data-srcset')
  }
  const syncPause = () => {
    if (!pause) return
    pause.hidden = reducedMotion
    pause.dataset.paused = String(paused)
    pause.setAttribute('aria-label', paused ? 'Продолжить смену слайдов' : 'Приостановить смену слайдов')
  }
  let timer
  let observer
  let fallbackVisibilityHandler

  const stopTimer = () => {
    windowRef.clearTimeout(timer)
    timer = undefined
    selectors.forEach(button => button.classList.remove('is-progressing'))
  }

  const setActiveIndex = index => {
    activeIndex = index
    loadSlide(index)
    if (carouselVisible) loadSlide((index + 1) % slides.length)
    carousel.dataset.activeStep = String(index)
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === index
      slide.classList.toggle('is-active', active)
      slide.setAttribute('aria-hidden', String(!active))
      slide.toggleAttribute('inert', !active)
      if (active) slide.setAttribute('aria-current', 'step')
      else slide.removeAttribute('aria-current')
    })
    selectors.forEach((button, buttonIndex) => {
      const active = buttonIndex === index
      button.setAttribute('aria-pressed', String(active))
      if (active) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
    })
  }

  const startTimer = () => {
    stopTimer()
    if (paused || reducedMotion || documentRef.visibilityState === 'hidden' || !carouselVisible) return
    void selectors[activeIndex]?.offsetWidth
    selectors[activeIndex]?.classList.add('is-progressing')
    timer = windowRef.setTimeout(() => {
      setActiveIndex(getNextTrainingIndex(activeIndex, 1, slides.length))
      startTimer()
    }, interval)
  }

  const changeSlide = index => {
    if (!Number.isInteger(index) || index < 0 || index >= slides.length) return
    setActiveIndex(index)
    startTimer()
  }

  const onClick = event => {
    if (pause?.contains(event.target)) {
      paused = !paused
      syncPause()
      startTimer()
      return
    }
    const control = event.target.closest?.('[data-training-prev], [data-training-next], [data-training-select]')
    if (!control || !carousel.contains(control)) return
    if (control.hasAttribute('data-training-prev')) {
      changeSlide(getNextTrainingIndex(activeIndex, -1, slides.length))
    } else if (control.hasAttribute('data-training-next')) {
      changeSlide(getNextTrainingIndex(activeIndex, 1, slides.length))
    } else {
      changeSlide(Number(control.dataset.trainingSelect))
    }
  }

  let swipe
  const onPointerDown = event => {
    swipe = event.pointerType === 'touch' && event.isPrimary && !event.target.closest('button')
      ? { id: event.pointerId, x: event.clientX, y: event.clientY }
      : null
  }
  const onPointerUp = event => {
    const start = swipe
    swipe = null
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(event.clientY - start.y) * 1.5) return
    changeSlide(getNextTrainingIndex(activeIndex, dx < 0 ? 1 : -1, slides.length))
  }
  const onKeyDown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      changeSlide(getNextTrainingIndex(activeIndex, -1, slides.length))
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      changeSlide(getNextTrainingIndex(activeIndex, 1, slides.length))
    }
  }

  const onVisibilityChange = () => {
    if (documentRef.visibilityState === 'hidden') stopTimer()
    else startTimer()
  }
  const onMotionPreferenceChange = event => {
    reducedMotion = event.matches
    syncPause()
    if (reducedMotion) stopTimer()
    else startTimer()
  }
  const setCarouselVisible = visible => {
    if (carouselVisible === visible) return
    carouselVisible = visible
    if (carouselVisible) {
      loadSlide((activeIndex + 1) % slides.length)
      startTimer()
    }
    else stopTimer()
  }

  if (Observer) {
    observer = new Observer(entries => {
      const entry = entries.find(item => item.target === visibilityTarget)
      if (!entry) return
      setCarouselVisible(entry.isIntersecting && entry.intersectionRatio >= 0.15)
    }, { threshold: 0.15 })
    observer.observe(visibilityTarget)
  } else {
    fallbackVisibilityHandler = () => {
      const bounds = visibilityTarget.getBoundingClientRect()
      setCarouselVisible(bounds.bottom > 0 && bounds.top < windowRef.innerHeight)
    }
    windowRef.addEventListener('scroll', fallbackVisibilityHandler, { passive: true })
    windowRef.addEventListener('resize', fallbackVisibilityHandler)
    fallbackVisibilityHandler()
  }

  syncPause()
  setActiveIndex(activeIndex)
  carousel.addEventListener('click', onClick)
  carousel.addEventListener('keydown', onKeyDown)
  carousel.addEventListener('pointerdown', onPointerDown)
  carousel.addEventListener('pointerup', onPointerUp)
  documentRef.addEventListener('visibilitychange', onVisibilityChange)
  motionQuery?.addEventListener?.('change', onMotionPreferenceChange)
  startTimer()

  return () => {
    stopTimer()
    carousel.removeEventListener('click', onClick)
    carousel.removeEventListener('keydown', onKeyDown)
    carousel.removeEventListener('pointerdown', onPointerDown)
    carousel.removeEventListener('pointerup', onPointerUp)
    documentRef.removeEventListener('visibilitychange', onVisibilityChange)
    motionQuery?.removeEventListener?.('change', onMotionPreferenceChange)
    observer?.disconnect()
    if (fallbackVisibilityHandler) {
      windowRef.removeEventListener('scroll', fallbackVisibilityHandler)
      windowRef.removeEventListener('resize', fallbackVisibilityHandler)
    }
  }
}
