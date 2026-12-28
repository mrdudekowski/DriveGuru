import React from 'react'
import SourceSection from '../../src/components/SourceSection'
import ceny from '../../src/content/source-sections/ceny.html?raw'
import { decoratePricingSection } from './pricingMarkup'
import './PriceSection.css'
import '../../src/components/CollapseMotion.css'

export default function PricingSection({ pageHeading = false }) {
  return <SourceSection className="pricing-content" html={decoratePricingSection(ceny, {pageHeading})} headingPlan={pageHeading ? 'pricing-story' : undefined} />
}
