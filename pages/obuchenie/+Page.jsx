import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import SourceSection from '../../src/components/SourceSection'
import etapy from '../../src/content/source-sections/etapy.html?raw'
import online from '../../src/content/source-sections/online.html?raw'
import './training.css'

export default function Page() {
  useConfig()({ title: 'Как проходит обучение' })
  return <div className="source-page training-page"><SourceSection html={etapy} headingPlan="training-lead" /><SourceSection html={online} /></div>
}
