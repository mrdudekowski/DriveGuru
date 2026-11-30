import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import SourceSection from '../../src/components/SourceSection'
import trustFacts from '../../src/content/source-sections/trust-facts.html?raw'
import founder from '../../src/content/source-sections/osnovatel.html?raw'
import './about-page.css'

// IAB baseline AX inspection exposes these five untitled decorative icons as images.
const trustFactsWithDecorativeIconsHidden = trustFacts.replace(
  /(<div class="pitem">\s*)<svg\b/g,
  '$1<svg aria-hidden="true"',
)

export default function Page() {
  useConfig()({ title: 'Выбор автошколы — дело ответственное. Это правда.' })
  return <div className="source-page about-page"><SourceSection html={trustFactsWithDecorativeIconsHidden} headingPlan="school-lead" /><SourceSection html={founder} /></div>
}
