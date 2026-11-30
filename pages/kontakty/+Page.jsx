import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import SourceSection from '../../src/components/SourceSection'
import addresses from '../../src/content/source-sections/adresa.html?raw'
import './contacts-page.css'

export default function Page() {
  useConfig()({ title: 'Класс в центре' })
  return <div className="source-page contacts-page"><SourceSection html={addresses} headingPlan="contacts-lead" /></div>
}
