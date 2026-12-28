import React from 'react'
import { categoryBPrices, practiceText, pricingDescription } from '../../src/content/prices'
import school from '../../src/content/structured-data.json'

const structuredData = {
  ...school,
  hasOfferCatalog: {
    ...school.hasOfferCatalog,
    itemListElement: [
      ...categoryBPrices.map(offer => ({
        '@type': 'Offer', name: `${offer.title}, ${practiceText(offer)}`,
        price: String(offer.amount), priceCurrency: offer.currency,
      })),
      ...school.hasOfferCatalog.itemListElement,
    ],
  },
}

export default function Head() {
  return <>
    <meta name="yandex-verification" content="5b60bc8fa28c1f1d" />
    <meta name="description" content={pricingDescription} />
    <link rel="canonical" href="https://drive-guru.ru/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Драйв Гуру" />
    <meta property="og:locale" content="ru_RU" />
    <meta property="og:url" content="https://drive-guru.ru/" />
    <meta property="og:title" content="Автошкола «Драйв Гуру» во Владивостоке — со спокойным вайбом" />
    <meta property="og:description" content="Права категории B на автомате и механике. Инструкторы, которые не орут, класс в центре, рассрочка, прокат авто выпускникам без стажа." />
    <meta property="og:image" content="https://drive-guru.ru/assets/images/hero-v3.webp" />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
  </>
}
