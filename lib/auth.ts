import crypto from 'crypto'

const SECRET = process.env.SESSION_SECRET || 'dev-secret-change-me'

function signPayload(payload: string) {
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex')
  return `${payload}.${sig}`
}

function verifyPayload(token?: string | null): string | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payload, sig] = parts
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('hex')
  if (sig.length !== expected.length) return null
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  return payload
}

export function signBusinessId(id: string) {
  return signPayload(`business:${id}`)
}

export function verifyBusinessToken(token?: string | null): string | null {
  const payload = verifyPayload(token)
  if (!payload) return null
  const [prefix, id] = payload.split(':')
  if (prefix !== 'business' || !id) return null
  return id
}

export function signSuperAdminToken() {
  return signPayload('super-admin')
}

export function verifySuperAdminToken(token?: string | null): boolean {
  const payload = verifyPayload(token)
  return payload === 'super-admin'
}