// Question wording and choices checked in the live inline Q array, 2026-11-02.
export const questions = [
  { key: 'goal', title: 'Что для тебя сейчас главное?', options: [
    { value: 'confidence', label: 'Побороть страх за рулём' },
    { value: 'license', label: 'Получить права побыстрее' },
    { value: 'independence', label: 'Уверенно ездить после прав' },
  ] },
  { key: 'box', title: 'На какой коробке хочешь учиться?', options: [
    { value: 'automatic', label: 'Автомат (АКПП)' },
    { value: 'manual', label: 'Механика (МКПП)' },
    { value: 'undecided', label: 'Ещё не решил' },
  ] },
  { key: 'exp', title: 'Есть опыт вождения или уже учился в автошколе?', options: [
    { value: 'experienced', label: 'Да, уже водил(а) или учился' },
    { value: 'beginner', label: 'Нет, начинаю с нуля' },
  ] },
]
