import React from 'react'
import { costQuizLink } from '../data/navigation'
import { privacyPolicy } from '../data/contacts'
import { openCookieSettings } from '../features/consent/CookieConsent'
import './SiteFooter.css'

function SocialIcon({ name }) {
  if (name === 'whatsapp') return <svg className="site-footer__social-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.8a8.2 8.2 0 1 1 16-3.5Z"/><path d="M8.2 7.8c.3-.5.6-.5.9-.5h.6c.2 0 .4.1.5.4l.8 1.9c.1.3.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .7.4.7 1 1.4 1.7 1.9.7.5 1.4.8 1.8.9.3.1.5 0 .7-.2l.8-.9c.2-.2.4-.3.7-.2l1.8.8c.3.1.4.3.4.5 0 .3-.2 1.2-.8 1.7-.5.5-1.2.7-1.8.7-.5 0-1.2-.1-2-.5-.7-.3-1.6-.7-2.5-1.5-1-.8-1.8-1.8-2.3-2.7-.5-.8-.7-1.5-.7-2.2 0-.7.3-1.3.6-1.7Z"/></svg>
  if (name === 'telegram') return <svg className="site-footer__social-icon site-footer__social-icon--fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.7 4.6 18.4 20c-.2 1.1-.8 1.4-1.7.9l-4.7-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.8 8.8-8c.4-.3-.1-.5-.6-.2L6.3 14 1.7 12.6c-1-.3-1-1 .2-1.5L20 4.1c.8-.3 1.8.2 1.7.5Z"/></svg>
  if (name === 'instagram') return <svg className="site-footer__social-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.6 6.5h.01"/></svg>
  if (name === 'youtube') return <svg className="site-footer__social-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/></svg>
  return null
}

export default function SiteFooter({ contacts = [] }) {
  const phone = contacts.find(({ href = '' }) => href.startsWith('tel:'))
  const telegram = contacts.find(({ href = '' }) => href.includes('t.me/'))
  const whatsapp = contacts.find(({ href = '' }) => href.includes('wa.me/'))
  const office = contacts.find(({ label = '' }) => label.includes('Алеутская'))
  const autodrome = contacts.find(({ label = '' }) => label.includes('Автодром'))
  const officeHours = contacts.filter(({ label = '' }) => /^(Пн|Сб|Вс)/.test(label))

  return <footer id="footer" className="site-footer">
    <div className="site-container site-footer__grid">
      <div className="site-footer__brand-column">
        <a className="site-footer__brand" href="/" aria-label="Драйв Гуру"><img src="/images/brand/logo-v3.webp" width="595" height="271" alt="Драйв Гуру" /></a>
        <p className="site-footer__address">Автошкола Драйв Гуру<br />
          {office?.href && <a href={office.href}>{office.label}</a>}
          {autodrome && <><br /><span>{autodrome.label}</span></>}
        </p>

      </div>
      <div className="site-footer__column">
        <h2>Связаться</h2>
        {phone && <a href={phone.href}>{phone.label}</a>}
        {whatsapp && <a href={whatsapp.href} target="_blank" rel="noopener"><SocialIcon name="whatsapp" />{whatsapp.label}</a>}
        {telegram && <a href={telegram.href} target="_blank" rel="noopener"><SocialIcon name="telegram" />{telegram.label}</a>}
        <a href="https://www.instagram.com/drive_guru" target="_blank" rel="noopener"><SocialIcon name="instagram" />nelzyagram</a>
        <a href="https://www.youtube.com/@driveguru4301" target="_blank" rel="noopener"><SocialIcon name="youtube" />YouTube</a>
      </div>
      <div className="site-footer__column">
        {officeHours.length > 0 && <div className="site-footer__schedule"><h2>Часы работы</h2><p>{officeHours.map((item, index) => <React.Fragment key={item.label}>{index > 0 && <br />}{item.label}</React.Fragment>)}</p></div>}
        <a className="site-footer__booking" href={costQuizLink.href}>{costQuizLink.label} →</a>
        <a className="site-footer__policy" href={privacyPolicy.href} target="_blank" rel="noopener">Политика конфиденциальности</a>
        <div className="site-footer__maps">
          <a href="https://2gis.ru/vladivostok/geo/70000001091306613" target="_blank" rel="noopener" aria-label="Мы на 2ГИС"><img src="/assets/images/2gis.webp" alt="2ГИС" loading="lazy" /></a>
          <a href="https://yandex.ru/maps/org/drayv_guru/209434605599" target="_blank" rel="noopener" aria-label="Мы на Яндекс Картах"><img src="/assets/images/yandex.webp" alt="Яндекс Карты" loading="lazy" /></a>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>© {new Date().getFullYear()} Drive Guru</span>
        <button className="site-footer__cookie-settings" type="button" onClick={openCookieSettings}>Настройки cookie</button>
      </div>
    </div>
  </footer>
}