import { pricingDescription } from '../../src/content/prices'
import React from 'react'
import PageMetadata from '../../src/components/PageMetadata'

export default function Head() {
  return <PageMetadata path="/stoimost/" description={pricingDescription} />
}
