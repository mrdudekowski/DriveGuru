import React from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import { adviceArticles } from '../../../src/content/advice'
import PageMetadata from '../../../src/components/PageMetadata'

export default function Head() {
  const { routeParams } = usePageContext()
  const article = adviceArticles.find(item => item.slug === routeParams.slug)
  if (!article) return null
  return <PageMetadata path={`/sovety/${article.slug}/`} description={article.excerpt} type="article" />
}
