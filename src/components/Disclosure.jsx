import React from 'react'
import './Disclosure.css'

/** Native keyboard-accessible disclosure. name optionally groups related questions. */
export default function Disclosure({ title, children, id, name, defaultOpen = false, className = '' }) {
  return <details className={`disclosure ${className}`} id={id} name={name} open={defaultOpen || undefined}>
    <summary>{title}<span aria-hidden="true" className="disclosure__mark" /></summary>
    <div className="disclosure__body">{children}</div>
  </details>
}
