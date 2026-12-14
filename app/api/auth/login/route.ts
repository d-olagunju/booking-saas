import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import { signBusinessId } from '@/lib/auth'

const hashPassword = (password: string) =>
  crypto.createHash('sha256').update(password).digest('hex')

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: business, error } = await supabaseAdmin
      .from('businesses')
      .select('*')
      .eq('email', email)
      .single()

    if (error || !business) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password.' }
      )
    }

    if (business.password_hash !== hashPassword(password)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password.' }
      )
    }

    if (business.status && business.status !== 'active') {
      return NextResponse.json(
        { success: false, error: 'This business account is suspended.' },
        { status: 403 }
      )
    }

    const cookieStore = await cookies()
    cookieStore.set('business_session', signBusinessId(business.id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })

    return NextResponse.json({
      success: true,
      business: { id: business.id, name: business.name },
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}