import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import SourceSection from '../../src/components/SourceSection'
import trustFacts from '../../src/content/source-sections/trust-facts.html?raw'
import founder from '../../src/content/source-sections/osnovatel.html?raw'
import './about-page.css'

function requireFragment(source, pattern, label) {
  const fragment = source.match(pattern)?.[1]
  if (!fragment) throw new Error(`Could not compose /o-shkole/: missing ${label} source fragment`)
  return fragment
}

const intro = requireFragment(
  trustFacts,
  /<div class="parents-card">([\s\S]*?)<div class="pgrid">/,
  'intro',
).replace('<h2 ', '<h1 ').replace('</h2>', '</h1>')
const facts = requireFragment(
  trustFacts,
  /<div class="pgrid">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/section>/,
  'official facts',
)
const founderContent = requireFragment(
  founder,
  /<div class="fnd">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/,
  'founder story',
)
const schoolLayout = `<section class="sec band"><div class="wrap"><div class="parents-card"><div class="about-columns"><section class="about-facts" aria-labelledby="about-facts-title"><div class="pgrid"><header class="about-intro">${intro}</header><h2 id="about-facts-title" class="about-section-title">Что можно проверить</h2>${facts}</div></section><section class="about-founder" id="osnovatel" aria-label="Основатель автошколы"><div class="fnd">${founderContent}</div></section></div></div></div></section>`

export default function Page() {
  useConfig()({ title: 'Выбор автошколы — дело ответственное. Это правда.' })
  return <div className="source-page about-page"><SourceSection html={schoolLayout} /></div>
}
