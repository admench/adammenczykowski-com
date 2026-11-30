import type { H3Event } from 'h3'

const listId = 'lst_7a032e01ed1848febffa3be7f30c59ba'
const encoder = new TextEncoder()
const tokenLifetime = 60 * 60 * 1000
const resendWindow = 15 * 60 * 1000

interface Contact {
  id: string
  marketingConsent: string
}

export function newsletterConfig(event: H3Event) {
  const { nightmailApiKey, nightmailFrom, newsletterSecret, newsletterOrigin } = useRuntimeConfig(event)

  if (!nightmailApiKey || !nightmailFrom || !/^[a-f0-9]{64}$/i.test(newsletterSecret)) {
    throw createError({ statusCode: 503, statusMessage: 'Newsletter signup is unavailable' })
  }

  return { apiKey: nightmailApiKey, from: nightmailFrom, secret: newsletterSecret, origin: newsletterOrigin }
}

function tokenKey(secret: string) {
  const bytes = Uint8Array.from(secret.match(/../g)!, pair => Number.parseInt(pair, 16))
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt'])
}

function encodeToken(bytes: Uint8Array) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

async function createToken(email: string, secret: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const payload = encoder.encode(JSON.stringify({ email, expires: Date.now() + tokenLifetime }))
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await tokenKey(secret), payload)

  return encodeToken(iv) + encodeToken(new Uint8Array(ciphertext))
}

export async function verifyNewsletterToken(token: unknown, secret: string) {
  if (typeof token === 'string' && /^(?:[a-f0-9]{2}){29,512}$/.test(token)) {
    try {
      const bytes = Uint8Array.from(token.match(/../g)!, pair => Number.parseInt(pair, 16))
      const payload = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: bytes.slice(0, 12) },
        await tokenKey(secret),
        bytes.slice(12)
      )
      const { email, expires } = JSON.parse(new TextDecoder().decode(payload))
      if (typeof email === 'string' && typeof expires === 'number' && expires > Date.now()) {
        return email
      }
    } catch {
      // Treat a failed authentication check like any other invalid link.
    }
  }

  throw createError({ statusCode: 400, statusMessage: 'This confirmation link is invalid or has expired' })
}

function nightmailClient(apiKey: string) {
  return $fetch.create({
    baseURL: 'https://nightmail.dev/v1',
    headers: { Authorization: `Bearer ${apiKey}` },
    timeout: 8000,
    retry: 0
  })
}

export async function sendNewsletterConfirmation(email: string, config: ReturnType<typeof newsletterConfig>) {
  const link = new URL('/newsletter/confirm', config.origin)
  link.hash = await createToken(email, config.secret)

  const bucket = Math.floor(Date.now() / resendWindow)
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(`${config.secret}:${bucket}:${email}`))
  const nightmail = nightmailClient(config.apiKey)
  const response = await nightmail.raw<{ error?: { code?: string } }>('/emails/send', {
    method: 'POST',
    headers: { 'Idempotency-Key': `newsletter-${encodeToken(new Uint8Array(digest))}` },
    body: {
      from: config.from,
      to: email,
      kind: 'transactional',
      tracking: false,
      subject: 'Confirm your subscription to Adam Menczykowski’s newsletter',
      html: `<p><a href="${link.href}">Click here to verify your email</a> and confirm your subscription.</p><p>This link expires in one hour. If you didn’t request it, you can ignore this email.</p>`,
      text: `Open this link and confirm to subscribe:\n\n${link.href}\n\nThis link expires in one hour. If you didn’t request it, you can ignore this email.`
    },
    ignoreResponseError: true
  })

  // Nightmail deduplicates repeated sends to the same address within a window.
  const code = response._data?.error?.code
  if (!response.ok && code !== 'IDEMPOTENCY_CONFLICT' && code !== 'IDEMPOTENCY_IN_PROGRESS') {
    throw createError({ statusCode: 502, statusMessage: 'Could not send a confirmation email' })
  }
}

export async function subscribeToNewsletter(email: string, apiKey: string) {
  const nightmail = nightmailClient(apiKey)
  const findContact = async () => {
    const { data } = await nightmail<{ data: Contact[] }>('/contacts', { query: { email, limit: 1 } })
    return data[0]
  }

  let contact = await findContact()
  if (!contact) {
    const response = await nightmail.raw<Contact>('/contacts', {
      method: 'POST',
      body: { email },
      ignoreResponseError: true
    })
    // Another confirmation may have created this contact after the lookup.
    contact = response.status === 409 ? await findContact() : response.ok ? response._data : undefined
  }
  if (!contact) {
    throw createError({ statusCode: 502, statusMessage: 'Could not create the newsletter contact' })
  }

  if (contact.marketingConsent !== 'subscribed') {
    await nightmail(`/contacts/${encodeURIComponent(contact.id)}/consent`, {
      method: 'POST',
      body: {
        status: 'subscribed',
        source: 'website-newsletter',
        evidence: 'Confirmed subscription using an emailed verification link',
        confirmResubscribe: false
      }
    })
  }

  await nightmail(`/lists/${listId}/members`, {
    method: 'POST',
    body: { contactIds: [contact.id] }
  })
}
