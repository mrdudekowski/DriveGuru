import React, { useEffect, useRef, useState } from 'react'
import { questions } from './questions'
import { calculatePrice } from './calculatePrice'
import { categoryBPrices, paymentPlan } from '../../content/prices'
import LeadForm from '../lead/LeadForm'
import './CostQuiz.css'

const formatPrice = amount => `${new Intl.NumberFormat('ru-RU').format(amount)} ₽`
const gearboxLabels = { automatic: 'Автомат (АКПП)', manual: 'Механика (МКПП)', undecided: 'Ещё не выбрана' }

function QuizResult({ answers, onBack }) {
  const result = calculatePrice({ goal: answers.goal, transmission: answers.box, experience: answers.exp }, categoryBPrices)
  const selected = categoryBPrices.find(price => price.id === result.packageKey)
  const manual = categoryBPrices.find(price => price.id === 'manual')
  const undecidedBeginner = answers.box === 'undecided' && answers.exp === 'beginner'

  return <div className="cost-quiz__result">
    <p className="cost-quiz__eyebrow">Твой расчёт</p>
    <h2 id="quiz-title" tabIndex={-1}>{selected.title}</h2>
    <p className="cost-quiz__amount">{formatPrice(result.amount)}</p>
    <dl className="cost-quiz__facts">
      <div><dt>Коробка передач</dt><dd>{gearboxLabels[answers.box]}</dd></div>
      <div><dt>Практика</dt><dd>{selected.practiceHours === null ? 'Количество часов уточним перед договором' : `${selected.practiceHours} часов на ${result.packageKey === 'manual' ? 'механике' : 'автомате'}`}</dd></div>
    </dl>
    {undecidedBeginner && <p className="cost-quiz__clarification">Сейчас рассчитан пакет на автомате: {formatPrice(result.amount)}, {selected.practiceHours} часов практики. На механике: {formatPrice(manual.amount)}, {manual.practiceHours} часов. Поможем выбрать коробку перед записью.</p>}
    <ul className="cost-quiz__inclusions">{result.inclusions.map(inclusion => <li key={inclusion}>{inclusion}</li>)}</ul>
    <p className="cost-quiz__payment">{paymentPlan.description}</p>
    <button className="cost-quiz__back" type="button" onClick={onBack}>Назад к ответам</button>
  </div>
}

export default function CostQuiz() {
  const [answers, setAnswers] = useState({})
  const [step, setStep] = useState(0)
  const [complete, setComplete] = useState(false)
  const root = useRef(null)
  const mounted = useRef(false)
  const totalSteps = questions.length
  const currentStep = step + 1
  const question = questions[step]
  const progress = complete ? 100 : Math.round(currentStep / totalSteps * 100)
  const leadData = complete ? {
    ...Object.fromEntries(questions.map(item => [item.key, item.options.find(option => option.value === answers[item.key]).label])),
    price: `${answers.box === 'undecided' && answers.exp === 'beginner' ? 'от ' : ''}${formatPrice(calculatePrice({ goal: answers.goal, transmission: answers.box, experience: answers.exp }, categoryBPrices).amount)}`,
    group: '',
  } : {}

  useEffect(() => {
    if (mounted.current) root.current?.querySelector('#quiz-title')?.focus()
    mounted.current = true
  }, [step, complete])

  function next(event) {
    event.preventDefault()
    if (!answers[question.key]) return
    if (currentStep === totalSteps) setComplete(true)
    else setStep(step + 1)
  }

  return <section className="cost-quiz" ref={root} aria-labelledby="quiz-title">
    <div className="cost-quiz__progress-copy"><span>{complete ? 'Расчёт готов' : `Вопрос ${currentStep} из ${totalSteps}`}</span><span>{progress}%</span></div>
    <progress className="cost-quiz__progress" value={progress} max="100" aria-label="Пройдено вопросов" />
    {complete ? <QuizResult answers={answers} onBack={() => setComplete(false)} /> : <form onSubmit={next}>
      <h2 id="quiz-title" tabIndex={-1}>{question.title}</h2>
      <fieldset className="cost-quiz__options" aria-labelledby="quiz-title">
        {question.options.map((option, index) => <label className="cost-quiz__option" key={option.value}>
          <input type="radio" name={question.key} value={option.value} checked={answers[question.key] === option.value} onChange={() => setAnswers({ ...answers, [question.key]: option.value })} required />
          <span className="cost-quiz__option-number" aria-hidden="true">0{index + 1}</span><span>{option.label}</span>
        </label>)}
      </fieldset>
      <div className="cost-quiz__controls">
        {step > 0 && <button className="cost-quiz__back" type="button" onClick={() => setStep(step - 1)}>Назад</button>}
        <button className="button-primary" type="submit" disabled={!answers[question.key]}>{currentStep === totalSteps ? 'Показать стоимость' : 'Дальше'}<span aria-hidden="true">→</span></button>
      </div>
    </form>}
    <LeadForm source="quiz" leadData={leadData} />
  </section>
}
