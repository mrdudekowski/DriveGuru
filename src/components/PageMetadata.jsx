import React from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import { canonicalUrl, defaultSocialImage } from '../data/site'

export default function PageMetadata({ path, description, image = defaultSocialImage, type = 'website', noindex = false }) {
  const pageContext = usePageContext()
  const urlPathname = pageContext.urlPathname || (typeof window !== 'undefined' ? window.location.pathname : '/')
  // Vike inherits parent Heads: the advice index must not emit article metadata.
  if (path && urlPathname.replace(/\/$/, '') !== path.replace(/\/$/, '')) return null
  const url = canonicalUrl(path || '/404.html')
  return <>
    <meta name="description" content={description} />
    <link rel="canonical" href={url} />
    <meta property="og:type" content={type} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={url} />
    <meta property="og:image" content={canonicalUrl(image)} />
    <meta name="twitter:card" content="summary_large_image" />
    {noindex && <meta name="robots" content="noindex" />}
  </>
}
