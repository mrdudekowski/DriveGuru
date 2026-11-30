import React from 'react'
import './PhotoFeature.css'

/** image: { src, alt, width, height }; keeps the supplied photo's original ratio. */
export default function PhotoFeature({ image, caption, children, reverse = false, className = '' }) {
  return <div className={`photo-feature ${reverse ? 'photo-feature--reverse' : ''} ${className}`}>
    <figure>
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
    {children && <div className="photo-feature__copy">{children}</div>}
  </div>
}
