// Names, roles and biographies checked against the live team section, 2026-11-02.
// Copy is edited from the school's own descriptions; no new credentials are added.
const source = 'https://drive-guru.ru/#team'
const portraitSizes = {
  'ilya3.webp': [1920, 2851], 'dmitry.webp': [800, 800], 'maxim.webp': [800, 800],
  'natalya.webp': [800, 800], 'anastasia.webp': [800, 800], 'anya3.webp': [1920, 2851],
}
const person = (id, name, role, file, biography) => ({ id, name, role, portrait: `/images/team/${file}`, alt: `${name}, ${role.toLowerCase()} автошколы Драйв Гуру`, width: portraitSizes[file][0], height: portraitSizes[file][1], biography, source, verifiedAt: '2026-11-02' })

export const instructors = [
  person('ilya', 'Илья', 'Инструктор', 'ilya3.webp', 'Объясняет сложные задачи с юмором. Помогает освоиться за рулём и спокойнее относиться к ошибкам.'),
  person('dmitry', 'Дмитрий', 'Инструктор', 'dmitry.webp', 'Интеллигентный, тактичный и совсем не душный инструктор. После занятия захочется заварить зелёный чай и перечитать «Гордость и предубеждение». А хаос на Луговой он объяснит на примере космической пыли.'),
  person('maxim', 'Максим', 'Инструктор', 'maxim.webp', 'Объясняет на пальцах и спокойно относится к тому, что машина снова заглохла. Даёт время разобраться.'),
  person('natalya', 'Наталья', 'Инструктор', 'natalya.webp', 'Помогает справиться со страхом руля. Спокойно поддерживает тех, кому пока трудно поверить в свои силы.'),
  person('anastasia', 'Анастасия', 'Инструктор', 'anastasia.webp', 'Терпеливо занимается с учениками, которым трудно решиться на первую поездку. Объясняет без повышения голоса.'),
]
export const administrators = [
  person('anya', 'Аня', 'Администратор', 'anya3.webp', 'Составляет расписание и помогает с переносом занятий, если инструктор заболел. Ищет свободное время для учеников.'),
]
export const team = [...instructors, ...administrators]
