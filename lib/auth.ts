import crypto from 'crypto'

const SECRET = process.env.SESSION_SECRET || 'dev-secret-change-me'

export function signBusinessId(id: string) {
  const sig = crypto.createHmac('sha256', SECRET).update(id).digest('hex')
  return `${id}.${sig}`
}

export function verifyBusinessToken(token?: string | null): string | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [id, sig] = parts
  const expected = crypto.createHmac('sha256', SECRET).update(id).digest('hex')
  if (sig.length !== expected.length) return null
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  return id
}