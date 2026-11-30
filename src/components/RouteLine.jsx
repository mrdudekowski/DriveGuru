import React from 'react'
import './RouteLine.css'

/** A learning journey: steps are { id, title, description? }; currentStep is an id. */
export default function RouteLine({ steps, currentStep, label = 'Путь обучения', className = '' }) {
  return <ol className={`route-line ${className}`} aria-label={label}>
    {steps.map((step, index) => <li key={step.id} aria-current={step.id === currentStep ? 'step' : undefined}>
      <span className="route-line__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <h3>{step.title}</h3>
      {step.description && <p>{step.description}</p>}
    </li>)}
  </ol>
}
