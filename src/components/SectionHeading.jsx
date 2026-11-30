import React from 'react'
import './SectionHeading.css'

/** level is 1, 2 or 3; id belongs to the heading for aria-labelledby consumers. */
export default function SectionHeading({ eyebrow, title, children, id, level = 2, className = '' }) {
  const Heading = [1, 2, 3].includes(level) ? `h${level}` : 'h2'
  return <header className={`section-heading ${className}`}>
    {eyebrow && <p className="section-heading__eyebrow">{eyebrow}</p>}
    <Heading id={id}>{title}</Heading>
    {children && <div className="section-heading__intro">{children}</div>}
  </header>
}
