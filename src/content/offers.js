export const offersSource = { url: 'https://drive-guru.ru/', verifiedAt: '2026-11-02' }
export const friendReferral = {
  id: 'friend-referral', title: 'Приведи друга', public: true,
  eligibility: 'Бонус для учеников Драйв Гуру: друг заключает договор по твоей рекомендации.',
  rewardOptions: [
    { id: 'money', amount: 2000, currency: 'RUB', description: '2 000 ₽ деньгами или в счёт своих занятий' },
    { id: 'lesson', durationMinutes: 60, description: 'Бесплатный час вождения с инструктором' },
  ],
  rules: ['Выбери один из двух вариантов бонуса.', 'Бонус положен за каждого приведённого друга.', 'При оформлении друг должен сказать администратору, кто его порекомендовал.'],
  source: 'https://drive-guru.ru/#drug',
}
export const graduateRental = {
  id: 'graduate-rental', title: 'Прокат для выпускников', public: true,
  eligibility: 'Для выпускников Драйв Гуру после получения водительских прав.',
  minimumExperienceYears: 0,
  description: 'Своим выпускникам мы даём автомобиль в прокат сразу после получения прав, без стажа.',
  // No public rate, deposit, vehicle model, availability or insurance terms verified.
  price: null, deposit: null, vehicleModel: null,
  bookingDescription: 'Напиши администратору, чтобы узнать условия и договориться о прокате.',
  photos: [
    { src: '/images/cars/prokat-1.webp', alt: 'Прокатный автомобиль Драйв Гуру, вид сзади', width: 1200, height: 750 },
    { src: '/images/cars/prokat-2.webp', alt: 'Прокатный автомобиль Драйв Гуру, вид спереди', width: 900, height: 675 },
  ],
  source: 'https://drive-guru.ru/#prokat',
}
// No active rules, deadline or count are exported for public rendering.
export const guruChudes = {
  id: 'guru-chudes', title: 'Гуру Чудес', public: false,
  status: 'requires-owner-confirmation',
  source: 'https://drive-guru.ru/#chudesa',
}
export const publicOffers = [friendReferral, graduateRental]
