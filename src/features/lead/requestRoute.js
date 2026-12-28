export function legacyPricingRequestTarget(search = '', hash = '') {
  const params = new URLSearchParams(search)
  if (hash !== '#request' && !['exp','service','group'].some(key=>params.has(key))) return null
  const query = params.toString()
  return '/kontakty/' + (query ? '?' + query : '') + '#request'
}
