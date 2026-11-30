import React from 'react'
import { useConfig } from 'vike-react/useConfig'
import SourceSection from '../../src/components/SourceSection'
import LeadForm from '../../src/features/lead/LeadForm'
import ceny from '../../src/content/source-sections/ceny.html?raw'
import './pricing-page.css'

export default function Page() {
  useConfig()({ title: 'Честно и без сюрпризов' })
  const params = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search)
  const exp = params.get('exp') || ''
  const box = params.get('box') || ''
  const price = params.get('price') || ''
  const group = params.get('group') || ''
  const leadData = { exp: exp === 'experience' ? 'Уже учился в другой автошколе и есть опыт вождения' : exp === 'beginner' ? 'Нет, начинаю с нуля' : '', box: box === 'manual' ? 'Механика (МКПП)' : box === 'automatic' ? 'Автомат (АКПП)' : '', price, group }
  return <div className="source-page pricing-page">
    <div id="quiz" className="pricing-legacy-anchor" aria-hidden="true" />
    <SourceSection html={ceny} headingPlan="pricing" />
    <section className="pricing-request" id="request" aria-label="Заявка"><LeadForm source="pricing" leadData={leadData} headingLevel={2} /></section>
  </div>
}
