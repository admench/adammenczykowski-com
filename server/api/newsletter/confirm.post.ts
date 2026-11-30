export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const config = newsletterConfig(event)
  const email = await verifyNewsletterToken(body?.token, config.secret)

  try {
    await subscribeToNewsletter(email, config.apiKey)
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Could not confirm your subscription' })
  }

  return { ok: true }
})
