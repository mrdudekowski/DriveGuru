import React from 'react'
import { usePageContext } from 'vike-react/usePageContext'

export default function Head() {
  const pageContext = usePageContext()
  const urlPathname = pageContext.urlPathname || (typeof window !== 'undefined' ? window.location.pathname : '/')
  const isPolicyPage = urlPathname.replace(/\/+$/, '') === '/politika.html'
  return <>
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" />
    {!isPolicyPage && <meta property="og:locale" content="ru_RU" />}
  </>
}
