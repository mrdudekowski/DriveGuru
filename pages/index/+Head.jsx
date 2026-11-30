import React from 'react'
import structuredData from '../../src/content/structured-data.json'

export default function Head() {
  return <>
    <meta name="yandex-verification" content="5b60bc8fa28c1f1d" />
    <meta name="description" content="Автошкола Драйв Гуру во Владивостоке: автомат — 69 000 ₽ и 57 часов вождения, механика — 71 000 ₽ и 59 часов. Для ранее обучавшихся в другой автошколе с опытом — 49 000 ₽ и 32 часа. Рассрочка на 3 платежа." />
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
