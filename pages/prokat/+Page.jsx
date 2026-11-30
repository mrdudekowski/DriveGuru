import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import SourceSection from '../../src/components/SourceSection'
import rental from '../../src/content/source-sections/prokat.html?raw'
import './prokat-page.css'

export default function Page() {
  useConfig()({ title: 'Мы настолько уверены в своих, что даём им ключи от своей машины' })
  return <div className="source-page rental-page"><SourceSection html={rental} headingPlan="rental-lead" /></div>
}
