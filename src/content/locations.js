export const locationsSource = { url: 'https://drive-guru.ru/#adresa', verifiedAt: '2026-12-23' }
const officeSchedule = [
  { days: 'Пн–Чт', time: '11:00–18:30' },
  { days: 'Пт–Сб', time: '11:00–18:30', note: 'по предварительному звонку' },
  { days: 'Вс', time: 'выходной' },
]
export const office = {
  id: 'office', title: 'Класс и офис', city: 'Владивосток',
  address: 'ул. Алеутская, 11', room: 'каб. 704а', details: '7 этаж, кабинет 704а',
  schedule: officeSchedule,
  hours: officeSchedule.map(({ days, time, note }) => `${days}: ${time}${note ? ` ${note}` : ''}`),
  mapUrl: 'https://2gis.ru/vladivostok/geo/70000001091306613',
  yandexMapUrl: 'https://yandex.ru/maps/org/drayv_guru/209434605599',
  visitDescription: 'Заезжай на кофе. Покажем класс, познакомим с командой и ответим на вопросы об обучении.',
  photo: '/images/locations/ofis-1.webp', alt: 'Класс автошколы Драйв Гуру на Алеутской',
}
export const autodrome = {
  id: 'autodrome', title: 'Автодром на Луговой', city: 'Владивосток',
  address: 'ул. Куйбышева, 1', details: 'Район Луговой',
  // The public source provides neither separate opening hours nor a map link.
  hours: null, mapUrl: null,
  visitDescription: 'Здесь проходят первые занятия: начальные навыки и отработка манёвров на площадке.',
}
export const locations = [office, autodrome]
