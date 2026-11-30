// The goal personalizes the conversation; the live price depends on experience and gearbox.
// As on the source site, an undecided beginner receives the automatic reference price.
export function calculatePrice({ goal, transmission, experience }, prices) {
  if (!['confidence', 'license', 'independence'].includes(goal)
    || !['automatic', 'manual', 'undecided'].includes(transmission)
    || !['experienced', 'beginner'].includes(experience)) {
    throw new RangeError('Для расчёта нужны ответы на три вопроса')
  }
  const packageKey = experience === 'experienced' ? 'start' : transmission === 'manual' ? 'manual' : 'automatic'
  const selected = prices.find(price => price.id === packageKey)
  if (!selected) throw new RangeError(`Не найден пакет ${packageKey}`)
  return { amount: selected.amount, packageKey, inclusions: selected.inclusions }
}
