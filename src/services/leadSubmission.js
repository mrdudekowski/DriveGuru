import { metrikaId, canTrackMetrika, getAnalyticsConsent } from './metrika'

const endpoint = '/send.php'
const storageKey = 'dg.lead.v1'
const timeoutMs = 25000
let memoryRecord = null
let pendingSubmission = null
const errorMessages = {
  phone_recently_submitted: 'Заявка с этим телефоном уже принята. Новую можно отправить через час после предыдущей. Если нужно уточнить детали, позвони нам.',
  validation_failed: 'Проверь имя, телефон и согласие на обработку данных.',
  browser_unsupported: 'Открой сайт в современном браузере или свяжись с нами по телефону.',
  default: 'Не удалось подтвердить приём заявки. Повтори отправку, не меняя введённые данные.',
}

function failure(code) {
  const error = new Error(errorMessages[code] || errorMessages.default)
  error.code = code
  return error
}

function safeStorage() {
  try { return window.sessionStorage } catch { return null }
}

function readRecord(now) {
  let record = memoryRecord
  const storage = safeStorage()
  if (!record && storage) {
    try { record = JSON.parse(storage.getItem(storageKey)) } catch { record = null }
  }
  if (!record || typeof record.id !== 'string' || !/^[a-f0-9-]{36}$/.test(record.id) ||
      typeof record.hash !== 'string' || !/^[a-f0-9]{64}$/.test(record.hash) ||
      !Number.isFinite(record.created) || now - record.created > 86400000 || now < record.created) return null
  return record
}

function saveRecord(record) {
  memoryRecord = record
  const storage = safeStorage()
  try { storage?.setItem(storageKey, JSON.stringify(record)) } catch { /* keep in-memory retry identity */ }
}

function createUuid(cryptoApi) {
  if (!cryptoApi?.getRandomValues) throw failure('browser_unsupported')
  const bytes = new Uint8Array(16)
  cryptoApi.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

async function identify(payload) {
  const cryptoApi = window.crypto
  if (!cryptoApi?.subtle || !cryptoApi.getRandomValues || !window.TextEncoder) throw failure('browser_unsupported')
  const sourceData = {}
  Object.keys(payload).sort().forEach(key => {
    if (key !== 'channel' && key !== 'request_id') sourceData[key] = payload[key]
  })
  const encoded = new window.TextEncoder().encode(JSON.stringify(sourceData))
  const digest = await cryptoApi.subtle.digest('SHA-256', encoded)
  const hash = Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('')
  const now = Date.now()
  let record = readRecord(now)
  if (!record || record.hash !== hash || (record.accepted && now - (record.acceptedAt || record.created) >= 3600000)) {
    record = { id: createUuid(cryptoApi), hash, created: now, accepted: false, goalReported: false }
    saveRecord(record)
  }
  return record
}

async function performSubmission(payload) {
  const record = await identify(payload)
  if (record.accepted) return { accepted: true, request_id: record.id, shouldTrack: !record.goalReported }
  const controller = new AbortController()
  let timer
  try {
    const deadline = new Promise((resolve, reject) => {
      timer = window.setTimeout(() => { controller.abort(); reject(failure('timeout')) }, timeoutMs)
    })
    const request = fetch(endpoint, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      redirect: 'error',
      body: JSON.stringify({ ...payload, request_id: record.id }),
      keepalive: true, signal: controller.signal,
    }).then(async response => {
      let result
      try { result = await response.json() } catch { throw failure('invalid_response') }
      if (response.status === 429 && result?.error === 'phone_recently_submitted') throw failure('phone_recently_submitted')
      if (!response.ok || result?.ok !== true || result?.accepted !== true || result?.request_id !== record.id) {
        throw failure(result?.error === 'validation_failed' ? 'validation_failed' : 'not_confirmed')
      }
      return result
    })
    await Promise.race([request, deadline])
    record.accepted = true
    record.acceptedAt = Date.now()
    saveRecord(record)
    return { accepted: true, request_id: record.id, shouldTrack: !record.goalReported }
  } catch (error) {
    throw error?.code ? error : failure('network_error')
  } finally {
    window.clearTimeout(timer)
  }
}

export function submitLead(payload) {
  if (pendingSubmission) return pendingSubmission.then(result => ({ ...result, shouldTrack: false }))
  pendingSubmission = performSubmission(payload).finally(() => { pendingSubmission = null })
  return pendingSubmission
}

export function markLeadGoal(requestId) {
  const record = readRecord(Date.now())
  if (record?.id === requestId) {
    record.goalReported = true
    saveRecord(record)
  }
}

export function leadErrorMessage(error) {
  return errorMessages[error?.code] || errorMessages.default
}

export function trackLeadChannel(channel) {
  if (!canTrackMetrika() || getAnalyticsConsent() !== true) return
  if (!['форма', 'telegram', 'whatsapp'].includes(channel)) return
  try { window.ym?.(metrikaId, 'reachGoal', 'zayavka', { kanal: channel }) } catch { /* analytics must not block lead submission */ }
}
