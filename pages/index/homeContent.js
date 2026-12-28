import { brand } from '../../src/content/brand'
import { autodrome, office } from '../../src/content/locations'

// Home-page narrative, based on the verified content owners and current school site.
export const courseStages = [
  { id: 'meet', title: 'Знакомимся', description: `Обсудим обучение и ответим на вопросы. Можно приехать в офис: ${office.address}.` },
  { id: 'theory', title: 'Разбираемся в теории', description: brand.theory },
  { id: 'practice', title: 'Садимся за руль', description: `Начинаем на автодроме: ${autodrome.address}. Затем учимся применять правила в городе.` },
  { id: 'exam', title: 'Готовимся к экзамену', description: 'На внутреннем экзамене по вождению Вячеслав проверяет, что уже получается и над чем ещё нужно поработать.' },
]

export const reviewEvidence = {
  rating: '4,8',
  provider: '2ГИС',
  sourceUrl: 'https://2gis.ru/vladivostok/firm/70000001091306613/tab/reviews',
  verifiedAt: '2026-12-28',
  checkedLabel: '28 декабря 2026',
  author: 'Елизавета З',
  // Exact excerpt from the public review; no generated testimonial or portrait.
  excerpt: 'Также были занятия с Ильей, он ооочень спокойный и уравновешенный, не ругал и подбадривал, после занятий не оставалось вопросов.',
}
