// Course hours and prices from the school’s published tariffs and catalog.
export const pricingSource = { url: 'https://drive-guru.ru/#ceny', verifiedAt: '2026-12-28' }

export const commonInclusions = [
  'Полная теория с преподавателем или онлайн',
  'Практика на автодроме и в городе',
  'Первая помощь при ДТП в ТГМУ',
  'Возможность проката автомобиля после получения прав',
]

const extendedInclusions = [...commonInclusions, 'Гибкий индивидуальный график', 'Приоритетная запись к инструктору']

// Practice hours are the published course totals, not a conversion from lesson counts.
export const categoryBPrices = [
  { id: 'start', title: 'Категория B с опытом', category: 'B', audience: 'Для тех, у кого уже есть опыт', transmission: ['automatic', 'manual'], amount: 49000, currency: 'RUB', practiceHours: 32, inclusions: commonInclusions },
  { id: 'automatic', title: 'Категория B с нуля', category: 'B', audience: 'Для тех, кто садится за руль впервые', transmission: ['automatic'], amount: 69000, currency: 'RUB', practiceHours: 57, inclusions: extendedInclusions },
  { id: 'manual', title: 'Категория B с нуля', category: 'B', audience: 'Для тех, кто садится за руль впервые', transmission: ['manual'], amount: 71000, currency: 'RUB', practiceHours: 59, inclusions: extendedInclusions },
]

export const paymentPlan = { payments: 3, firstPaymentFrom: 10000, currency: 'RUB', surcharge: 0, description: 'Можно оплатить обучение в три платежа без переплат. Первый взнос от 10 000 ₽.' }
export const individualLessons = { amountFrom: 2500, currency: 'RUB', description: 'Для восстановления навыков, подготовки к пересдаче и тех, кто уже водит. Принимаем учеников любых автошкол.', durationMinutes: null }

export const programs = Object.fromEntries(categoryBPrices.map(offer => [offer.id, offer]))
export const transmissions = {
  automatic: { name: 'Автомат', code: 'АКПП', description: 'автоматической' },
  manual: { name: 'Механика', code: 'МКПП', description: 'механической' },
}
export const formatAmount = amount => amount.toLocaleString('ru-RU')
export const practiceText = offer => offer.id === 'start'
  ? `${offer.practiceHours} часа вождения`
  : `${offer.practiceHours} часов практики на ${transmissions[offer.id].description} коробке передач`
export const programSummary = offer => `${offer.practiceHours} ч · ${offer.amount.toLocaleString('ru-RU')} ₽`
export const requestHref = (experience, box) => `/kontakty/?exp=${experience}&box=${box}#request`

export const pricingDescription = `Обучение во Владивостоке с нуля на автомате — ${programSummary(programs.automatic)}, на механике — ${programSummary(programs.manual)}. Если уже учился и водил — ${programSummary(programs.start)}. Оплата в три платежа.`
