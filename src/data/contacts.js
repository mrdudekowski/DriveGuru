import { office, autodrome } from '../content/locations'

// One owner for direct contact destinations; addresses belong to locations.js.
export const contactLinks = {
  phone: { label: '+7 (952) 082-39-29', href: 'tel:+79520823929' },
  telegram: { label: 'Telegram · @guru_raspisanie', href: 'https://t.me/guru_raspisanie' },
  whatsapp: { label: 'WhatsApp', href: 'https://wa.me/79520823929' },
}
export const contactsSource = { url: 'https://drive-guru.ru/', verifiedAt: '2026-11-02' }
export const privacyPolicy = { href: '/politika.html', source: 'https://drive-guru.ru/politika.html' }
export const publicContacts = [
  contactLinks.phone, contactLinks.telegram, contactLinks.whatsapp,
  { label: `${office.city}, ${office.address}, ${office.details}`, href: office.mapUrl },
  { label: `${autodrome.title}: ${autodrome.address}` },
  ...office.hours.map(label => ({ label })),
]
