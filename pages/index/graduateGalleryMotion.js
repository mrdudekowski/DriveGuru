// Layout ownership stays here: React controls the toggle, this function controls
// the rail's data-expanded attribute only after the outgoing cards have faded.
const collapsedViews = new WeakMap()
const easing = 'cubic-bezier(.22, 1, .36, 1)'
const layoutDuration = 620

function visibleCards(rail, cards) {
  const bounds = rail.getBoundingClientRect()
  return new Set(cards.filter(card => {
    const rect = card.getBoundingClientRect()
    return rect.right > bounds.left + 4 && rect.left < bounds.right - 4
  }))
}
function snapshot(cards) {
  return new Map(cards.map(card => [card, card.getBoundingClientRect()]))
}
function inverseTransform(before, after) {
  return `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${after.width ? before.width / after.width : 1}, ${after.height ? before.height / after.height : 1})`
}

export async function animateGraduateGallery(viewport, rail, expand, { reducedMotion = false, signal } = {}) {
  const cards = [...rail.querySelectorAll('a')]
  const animations = []
  const previousInert = Boolean(rail.inert)
  if (expand) collapsedViews.set(rail, { scrollLeft: rail.scrollLeft, visible: visibleCards(rail, cards) })
  const saved = collapsedViews.get(rail) || { scrollLeft: 0, visible: new Set() }
  const applyLayout = expanded => {
    rail.dataset.expanded = String(expanded)
    rail.scrollLeft = expanded ? 0 : saved.scrollLeft
  }
  if (reducedMotion || !viewport.animate || !cards.every(card => card.animate) || signal?.aborted) {
    applyLayout(expand)
    return
  }
  const animate = (element, frames, options) => {
    const animation = element.animate(frames, { fill: 'both', ...options })
    animations.push(animation)
    return animation
  }
  const wait = list => Promise.allSettled(list.map(animation => animation.finished))
  const cancel = () => animations.forEach(animation => animation.cancel())
  signal?.addEventListener('abort', cancel, { once: true })
  rail.inert = true
  rail.dataset.motion = expand ? 'expanding' : 'collapsing'
  try {
    const beforeHeight = viewport.getBoundingClientRect().height
    const before = snapshot(cards)
    if (!expand) {
      // Measure the eventual carousel at today's width, then restore the grid
      // within the same frame. Only cards that will leave the viewport fade out.
      applyLayout(false)
      const retained = visibleCards(rail, cards)
      applyLayout(true)
      const outgoing = cards.filter(card => !retained.has(card))
      const fades = outgoing.map((card, index) => animate(card, [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(10px)' },
      ], { duration: 240, delay: index * 36, easing: 'ease-in-out' }))
      await wait(fades)
      if (signal?.aborted) return
      // Remeasure after the fades in case the viewport changed during them.
      const closingHeight = viewport.getBoundingClientRect().height
      const closingRects = snapshot(cards)
      applyLayout(false)
      const afterHeight = viewport.getBoundingClientRect().height
      animate(viewport, [{ height: `${closingHeight}px` }, { height: `${afterHeight}px` }], { duration: layoutDuration, easing })
      for (const card of retained) {
        animate(card, [
          { transform: inverseTransform(closingRects.get(card), card.getBoundingClientRect()) },
          { transform: 'translate(0, 0) scale(1, 1)' },
        ], { duration: layoutDuration, easing })
      }
    } else {
      applyLayout(true)
      const afterHeight = viewport.getBoundingClientRect().height
      animate(viewport, [{ height: `${beforeHeight}px` }, { height: `${afterHeight}px` }], { duration: layoutDuration, easing })
      cards.forEach((card, index) => {
        if (saved.visible.has(card)) {
          animate(card, [
            { transform: inverseTransform(before.get(card), card.getBoundingClientRect()) },
            { transform: 'translate(0, 0) scale(1, 1)' },
          ], { duration: layoutDuration, easing })
        } else {
          animate(card, [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ], { duration: 320, delay: index * 42, easing })
        }
      })
    }
    await wait(animations)
  } finally {
    signal?.removeEventListener('abort', cancel)
    applyLayout(expand)
    cancel()
    rail.inert = previousInert
    delete rail.dataset.motion
  }
}
