export function validateLead({ name, phone, consent }) {
  const errors = {}
  if (name.trim().length < 2) errors.name = 'Напиши, пожалуйста, имя: хотя бы 2 символа.'
  const digits = phone.replace(/\D/g, '')
  if (!/^[+\d\s().-]+$/.test(phone) || digits.length < 10 || digits.length > 15) {
    errors.phone = 'Проверь номер: нужно от 10 до 15 цифр.'
  }
  if (!consent) errors.consent = 'Отметь согласие, чтобы мы могли с тобой связаться.'
  return errors
}
