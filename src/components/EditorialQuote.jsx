import React from 'react'
import './EditorialQuote.css'

/** children must be an actual attributed quote; sourceUrl is optional public evidence. */
export default function EditorialQuote({ children, author, role, sourceUrl, className = '' }) {
  return <figure className={`editorial-quote ${className}`}>
    <blockquote cite={sourceUrl}>{children}</blockquote>
    <figcaption>{sourceUrl ? <a href={sourceUrl}>{author}</a> : author}{role && <span>{role}</span>}</figcaption>
  </figure>
}
