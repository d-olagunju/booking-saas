import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { signSuperAdminToken } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const { password } = await req.json()
    const expected = process.env.SUPER_ADMIN_PASSWORD

    if (!expected) {
      return NextResponse.json(
        { success: false, error: 'Master password is not configured.' },
        { status: 500 }
      )
    }

    if (password !== expected) {
      return NextResponse.json(
        { success: false, error: 'Incorrect master password.' },
        { status: 401 }
      )
    }

    const cookieStore = await cookies()
    cookieStore.set('super_admin_session', signSuperAdminToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}