import React from 'react'
import EditorialQuote from '../../src/components/EditorialQuote'
import { reviewEvidence } from './homeContent'

export default function ReviewFeature() {
  return <section className="section home-reviews site-container" data-home-surface="dark" aria-labelledby="review-title">
    <div className="home-reviews__source"><p className="home-eyebrow" id="review-title">04 / Ученики о занятиях</p><a className="home-reviews__rating" href={reviewEvidence.sourceUrl} aria-label={`Рейтинг ${reviewEvidence.rating} из 5 на ${reviewEvidence.provider}`}>{reviewEvidence.rating}<span aria-hidden="true">/ 5</span></a><p>Рейтинг на {reviewEvidence.provider}</p><p className="home-caption">Проверен <time dateTime={reviewEvidence.verifiedAt}>{reviewEvidence.checkedLabel}</time></p></div>
    <div><h2 className="home-visually-hidden">Отзыв о занятиях с инструктором</h2><EditorialQuote author={reviewEvidence.author} role="Фрагмент отзыва на 2ГИС" sourceUrl={reviewEvidence.sourceUrl}>{`«${reviewEvidence.excerpt}»`}</EditorialQuote><a className="home-text-link home-reviews__link" href={reviewEvidence.sourceUrl}>Читать отзывы на {reviewEvidence.provider} <span aria-hidden="true">↗</span></a></div>
  </section>
}
