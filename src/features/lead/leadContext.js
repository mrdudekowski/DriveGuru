import { formatAmount, programs, transmissions } from '../../content/prices'
const priceText = amount => `${formatAmount(amount)} ₽`
const generic = () => ({ key: 'training', title: 'Обучение в Драйв Гуру', summary: ['Поможем выбрать программу'], leadData: {} })
export function resolvePricingLeadContext(params) {
  const serviceKey = params.get('service')
  if (serviceKey === 'rental') {
    const details = 'Хочу узнать стоимость проката для выпускников, условия залога и свободные даты.'
    return { key: 'rental', title: 'Прокат автомобиля', summary: [details], leadData: { service: 'прокат автомобиля', serviceDetails: details } }
  }
  if (serviceKey === 'trial-drive') {
    const details = '60 минут на закрытом автодроме за 1 000 ₽. При записи на курс сумма засчитывается в стоимость обучения.'
    return { key: 'trial-drive', title: 'Пробное вождение', summary: [details], leadData: { service: 'пробное вождение', serviceDetails: details } }
  }
  if (serviceKey === 'mobile-contract') return { key: 'mobile-contract', title: 'Оформление договора без поездки в офис', summary: ['Администратор уточнит детали выезда'], leadData: { service: 'оформление договора без поездки в офис', serviceDetails: 'Интересует оформление договора без поездки в офис.' } }
  if (serviceKey) return generic()
  const exp = params.get('exp'), box = params.get('box')
  if (!['beginner', 'experience'].includes(exp) || !['automatic', 'manual'].includes(box)) return generic()
  const offer = programs[exp === 'experience' ? 'start' : box]
  const price = priceText(offer.amount)
  const transmission = `${transmissions[box].name} (${transmissions[box].code})`
  return { key: `${exp}-${box}`, title: offer.title, summary: [`${transmission} · ${offer.practiceHours} ч`, price], changeHref: `/stoimost/?box=${box}#ceny`, leadData: { exp: exp === 'experience' ? 'Уже учился в другой автошколе и есть опыт вождения' : 'Нет, начинаю с нуля', box: transmission, price } }
}
export function resolveGiftLeadContext(offer) {
  if (!offer) return { key: 'gift', title: 'Подарочный сертификат', summary: ['Поможем выбрать подарок'], leadData: { service: 'подарочный сертификат' } }
  return { key: `gift-${offer.id}`, title: offer.title, summary: [offer.price], leadData: { service: `подарочный сертификат «${offer.title}»`, serviceDetails: `Вариант: ${offer.title}. ${offer.price}` } }
}
