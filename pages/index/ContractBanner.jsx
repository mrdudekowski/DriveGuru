import React from 'react'
import './ContractBanner.css'

export default function ContractBanner() {
  return <section className="home-contract-banner" aria-labelledby="home-contract-title">
    <div className="home-contract-banner__copy">
      <h2 id="home-contract-title">Договор без поездки в офис</h2>
      <p>Приедем, чтобы подписать договор. Место и время согласуем заранее.</p>
      <a className="home-contract-banner__cta" href="/kontakty/?service=mobile-contract#request">Заказать выезд</a>
    </div>
    <img className="home-contract-banner__car" src="/assets/images/contract-drive-out/corolla-v14.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" />
    <img className="home-contract-banner__person" src="/assets/images/contract-drive-out/person.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" />
  </section>
}