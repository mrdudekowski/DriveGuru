// Confirmed in live CONFIG.price, pricing markup and JSON-LD, 2026-11-02.
export const pricingSource = { url: 'https://drive-guru.ru/#ceny', verifiedAt: '2026-11-02' }

export const commonInclusions = [
  'Полная теория с преподавателем или онлайн',
  'Практика на автодроме и в городе',
  'Первая помощь при ДТП в ТГМУ',
  'Возможность проката автомобиля после получения прав',
]

const extendedInclusions = [...commonInclusions, 'Гибкий индивидуальный график', 'Приоритетная запись к инструктору']

// A null hour count means the source does not specify it; never render as zero.
export const categoryBPrices = [
  { id: 'start', title: 'Стартовый пакет', category: 'B', audience: 'Для тех, у кого уже есть опыт', transmission: ['automatic', 'manual'], amount: 49000, currency: 'RUB', practiceHours: null, inclusions: commonInclusions },
  { id: 'automatic', title: 'Категория B с нуля', category: 'B', audience: 'Для тех, кто садится за руль впервые', transmission: ['automatic'], amount: 69000, currency: 'RUB', practiceHours: 57, inclusions: extendedInclusions },
  { id: 'manual', title: 'Категория B с нуля', category: 'B', audience: 'Для тех, кто садится за руль впервые', transmission: ['manual'], amount: 71000, currency: 'RUB', practiceHours: 59, inclusions: extendedInclusions },
]

export const paymentPlan = { payments: 3, firstPaymentFrom: 10000, currency: 'RUB', surcharge: 0, description: 'Можно оплатить обучение в три платежа без переплат. Первый взнос от 10 000 ₽.' }
export const individualLessons = { amountFrom: 2500, currency: 'RUB', description: 'Для восстановления навыков, подготовки к пересдаче и тех, кто уже водит. Принимаем учеников любых автошкол.', durationMinutes: null }
