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
    if (reducedMotion || documentRef.visibilityState === 'hidden' || !carouselVisible) return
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
    if (reducedMotion) stopTimer()
    else startTimer()
  }
  const setCarouselVisible = visible => {
    if (carouselVisible === visible) return
    carouselVisible = visible
    if (carouselVisible) startTimer()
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

  setActiveIndex(activeIndex)
  carousel.addEventListener('click', onClick)
  carousel.addEventListener('keydown', onKeyDown)
  documentRef.addEventListener('visibilitychange', onVisibilityChange)
  motionQuery?.addEventListener?.('change', onMotionPreferenceChange)
  startTimer()

  return () => {
    stopTimer()
    carousel.removeEventListener('click', onClick)
    carousel.removeEventListener('keydown', onKeyDown)
    documentRef.removeEventListener('visibilitychange', onVisibilityChange)
    motionQuery?.removeEventListener?.('change', onMotionPreferenceChange)
    observer?.disconnect()
    if (fallbackVisibilityHandler) {
      windowRef.removeEventListener('scroll', fallbackVisibilityHandler)
      windowRef.removeEventListener('resize', fallbackVisibilityHandler)
    }
  }
}
