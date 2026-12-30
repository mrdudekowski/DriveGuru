export function attachTeamCarousel(section, setExpanded) {
  if (!section) return () => {}

  const cards = [...section.querySelectorAll('[data-team-card]')]
  const grid = section.querySelector('.home-team__grid')
  if (!grid || cards.length < 2) return () => {}
  const selectors = [...section.querySelectorAll('[data-team-select]')]
  const mobile = window.matchMedia('(width < 48rem), (pointer: coarse) and (width < 60rem)')
  let current = Math.max(0, cards.findIndex(card => card.hasAttribute('data-team-current')))
  let swipe = null
  let suppressClick = false

  const positionNeighbors = () => {
    cards.forEach(card => card.removeAttribute('data-team-side'))
    cards[(current + 1) % cards.length].dataset.teamSide = 'next'
    cards[(current + cards.length - 1) % cards.length].dataset.teamSide = 'prev'
  }
  positionNeighbors()

  const select = index => {
    const previous = cards[current]
    const next = (index + cards.length) % cards.length
    if (next === current) return
    const card = cards[next]
    const hadFocus = previous.contains(document.activeElement)
    const expanded = previous.querySelector('[data-team-toggle]').getAttribute('aria-expanded') === 'true'
    setExpanded(previous, false)
    previous.removeAttribute('data-team-current')
    current = next
    card.setAttribute('data-team-current', '')
    positionNeighbors()
    setExpanded(card, expanded)
    selectors.forEach((button, buttonIndex) => button.setAttribute('aria-pressed', String(buttonIndex === current)))
    if (hadFocus) card.querySelector('[data-team-toggle]').focus({ preventScroll: true })
  }

  const onClick = event => {
    if (!mobile.matches) return
    if (suppressClick && event.detail !== 0) {
      suppressClick = false
      event.preventDefault()
      event.stopPropagation()
      return
    }
    const control = event.target.closest('[data-team-select]')
    if (control) select(Number(control.dataset.teamSelect))
  }

  const clearGesture = () => {
    if (swipe) {
      grid.removeAttribute('data-team-dragging')
      grid.style.removeProperty('--team-drag-x')
      if (swipe.target.hasPointerCapture?.(swipe.id)) swipe.target.releasePointerCapture(swipe.id)
    }
    swipe = null
  }

  const onPointerDown = event => {
    suppressClick = false
    clearGesture()
    if (!mobile.matches || !event.isPrimary || event.button !== 0 || !cards[current].contains(event.target)) return
    swipe = {
      id: event.pointerId, target: event.target, x: event.clientX, y: event.clientY,
      width: cards[current].offsetWidth, axis: null,
    }
    if (event.pointerType === 'mouse') event.target.setPointerCapture?.(event.pointerId)
  }

  const updateAxis = (gesture, dx, dy) => {
    if (gesture.axis || Math.max(Math.abs(dx), Math.abs(dy)) < 10) return
    if (Math.abs(dx) > Math.abs(dy) * 1.3) gesture.axis = 'horizontal'
    else if (Math.abs(dy) >= Math.abs(dx)) gesture.axis = 'vertical'
  }

  const onPointerMove = event => {
    if (!swipe || swipe.id !== event.pointerId) return
    const dx = event.clientX - swipe.x
    const dy = event.clientY - swipe.y
    updateAxis(swipe, dx, dy)
    if (swipe.axis) suppressClick = true
    // Touch-action handles vertical scrolling and pinch zoom. Only horizontal movement moves the card.
    if (swipe.axis !== 'horizontal') return
    grid.setAttribute('data-team-dragging', '')
    grid.style.setProperty('--team-drag-x', `${Math.max(-swipe.width, Math.min(swipe.width, dx))}px`)
  }

  const onPointerUp = event => {
    const start = swipe
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    updateAxis(start, dx, dy)
    clearGesture()
    if (start.axis) suppressClick = true
    if (start.axis !== 'horizontal' || Math.abs(dx) < 24 || Math.abs(dx) < Math.abs(dy) * 1.3) return
    const direction = dx < 0 ? 1 : -1
    select(current + direction)
  }

  // Trackpads send a sequence of wheel events, including momentum after release.
  let wheelTime = -Infinity
  let wheelDistance = 0
  let wheelHandled = false
  const onWheel = event => {
    if (!mobile.matches || swipe || event.ctrlKey || !cards[current].contains(event.target)) return
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.3) return
    event.preventDefault()
    if (event.timeStamp - wheelTime > 180) {
      wheelDistance = 0
      wheelHandled = false
    }
    wheelTime = event.timeStamp
    if (wheelHandled) return
    wheelDistance += event.deltaX * (event.deltaMode === 0 ? 1 : 16)
    if (Math.abs(wheelDistance) < 24) return
    wheelHandled = true
    select(current + Math.sign(wheelDistance))
  }

  const onPointerCancel = event => {
    if (swipe?.id === event.pointerId) clearGesture()
  }
  const onKeyDown = event => {
    if (!mobile.matches || event.altKey || event.ctrlKey || event.metaKey) return
    if (!event.target.closest('[data-team-card], .home-team__carousel-controls')) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      const direction = event.key === 'ArrowRight' ? 1 : -1
      select(current + direction)
      if (event.target.closest('[data-team-select]')) selectors[current].focus({ preventScroll: true })
    }
  }

  section.addEventListener('click', onClick, true)
  section.addEventListener('pointerdown', onPointerDown)
  section.addEventListener('pointermove', onPointerMove, { passive: true })
  section.addEventListener('pointerup', onPointerUp)
  section.addEventListener('pointercancel', onPointerCancel)
  grid.addEventListener('wheel', onWheel, { passive: false })
  section.addEventListener('keydown', onKeyDown)
  return () => {
    section.removeEventListener('click', onClick, true)
    section.removeEventListener('pointerdown', onPointerDown)
    section.removeEventListener('pointermove', onPointerMove)
    section.removeEventListener('pointerup', onPointerUp)
    section.removeEventListener('pointercancel', onPointerCancel)
    grid.removeEventListener('wheel', onWheel)
    section.removeEventListener('keydown', onKeyDown)
    clearGesture()
  }
}
