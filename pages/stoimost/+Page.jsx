import React, { useEffect } from 'react'
import { useConfig } from 'vike-react/useConfig'
import PricingSection from '../index/PricingSection'
import ContractBanner from '../index/ContractBanner'
import { legacyPricingRequestTarget } from '../../src/features/lead/requestRoute'
import './pricing-page.css'

export default function Page() {
  useConfig()({ title: 'Стоимость обучения | Драйв Гуру' })
  useEffect(() => {
    // URL fragments are not sent to the server, so retain the old generic form bookmark here.
    const target = legacyPricingRequestTarget(window.location.search, window.location.hash)
    if (target) window.location.replace(target)
  }, [])
  return <div className="source-page pricing-page">
    <div id="quiz" className="pricing-legacy-anchor" aria-hidden="true" />
    <PricingSection pageHeading />
    <ContractBanner />
    <aside className="pricing-contact site-container"><div><h2>Поможем с выбором</h2><p>Если пока не знаешь, какая программа подойдёт, обсуди её с администратором.</p></div><a className="button-primary" href="/kontakty/">Связаться с нами <span aria-hidden="true">↗</span></a></aside>
  </div>
}
