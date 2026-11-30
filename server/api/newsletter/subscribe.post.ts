export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (email.length > 254 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Enter a valid email address' })
  }

  const config = newsletterConfig(event)
  try {
    await sendNewsletterConfirmation(email, config)
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Could not send a confirmation email' })
  }

  setResponseStatus(event, 202)
  return { ok: true }
})
