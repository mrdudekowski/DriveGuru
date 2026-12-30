import React from 'react'
import { costQuizLink } from '../data/navigation'
import { privacyPolicy } from '../data/contacts'
import { openCookieSettings } from '../features/consent/CookieConsent'
import './SiteFooter.css'

function SocialIcon({ name }) {
  if (name === 'whatsapp') return <svg className="site-footer__social-icon site-footer__social-icon--fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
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
  const officeHours = contacts.filter(({ label = '' }) => /^(Пн|Пт|Сб|Вс)/.test(label))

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
        <a href="https://www.instagram.com/drive_guru" target="_blank" rel="noopener"><SocialIcon name="instagram" />Instagram</a>
        <a href="https://www.youtube.com/@driveguru4301" target="_blank" rel="noopener"><SocialIcon name="youtube" />YouTube</a>
      </div>
      <div className="site-footer__column">
        {officeHours.length > 0 && <div className="site-footer__schedule"><h2>Часы работы</h2><p>{officeHours.map((item, index) => <React.Fragment key={item.label}>{index > 0 && <br />}{item.label}</React.Fragment>)}</p></div>}
        <a className="site-footer__booking" href={costQuizLink.href}>{costQuizLink.label} →</a>
        <a className="site-footer__policy" href="/podarki/">Подарочные сертификаты</a>
        <a className="site-footer__policy" href={privacyPolicy.href} target="_blank" rel="noopener">Политика конфиденциальности</a>
        <div className="site-footer__maps">
          <a href="https://2gis.ru/vladivostok/geo/70000001091306613" target="_blank" rel="noopener" aria-label="Мы на 2ГИС"><img src="/assets/images/2gis-ico.webp" alt="" loading="lazy" /><span>2ГИС</span></a>
          <a href="https://yandex.ru/maps/org/drayv_guru/209434605599" target="_blank" rel="noopener" aria-label="Мы на Яндекс Картах"><img src="/assets/images/yandex-maps-full.svg" alt="Яндекс Карты" loading="lazy" /></a>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>© {new Date().getFullYear()} Drive Guru</span>
        <a className="site-footer__credit" href="https://t.me/mrdudekowski" target="_blank" rel="noopener noreferrer">
          Дизайн и разработка студии{' '}
          {/* SILA wordmark in Doloto outlines. */}
          <svg role="img" aria-label="SILA" viewBox="35 -700 825 700" fill="currentColor">
            <path d="M67-700H226V-445H194L162-509V-636H99V-382H226V-64L194 0H35V-255H67L99-191V-64H162V-318H35V-636Z" />
            <path d="M334-700H366V-64L334 0H302V-636Z" />
            <path d="M474-700H503V-64H633L601 0H442V-636Z" />
            <path fillRule="evenodd" d="M701-700H860V0H796V-319H733V-64L701 0H669V-636ZM796-636H733V-382H796Z" />
          </svg>
        </a>
        <button className="site-footer__cookie-settings" type="button" onClick={openCookieSettings}>Настройки cookie</button>
      </div>
    </div>
  </footer>
}
