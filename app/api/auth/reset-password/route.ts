import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

const hashPassword = (password: string) =>
  crypto.createHash('sha256').update(password).digest('hex')

export async function POST(req: Request) {
  try {
    const { email, code, newPassword } = await req.json()

    if (!email || !code || !newPassword) {
      return NextResponse.json(
        { success: false, error: 'Email, code and new password are required' },
        { status: 400 }
      )
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: business } = await supabaseAdmin
      .from('businesses')
      .select('id, reset_code, reset_code_expires_at, status')
      .eq('email', email)
      .maybeSingle()

    if (!business || !business.reset_code) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired code' },
        { status: 400 }
      )
    }

    if (business.status !== 'active') {
      return NextResponse.json(
        { success: false, error: 'Account is suspended' },
        { status: 403 }
      )
    }

    if (business.reset_code !== code.trim()) {
      return NextResponse.json(
        { success: false, error: 'Incorrect code' },
        { status: 400 }
      )
    }

    if (
      !business.reset_code_expires_at ||
      new Date(business.reset_code_expires_at) < new Date()
    ) {
      return NextResponse.json(
        { success: false, error: 'Code expired. Request a new one.' },
        { status: 400 }
      )
    }

    const { error } = await supabaseAdmin
      .from('businesses')
      .update({
        password_hash: hashPassword(newPassword),
        reset_code: null,
        reset_code_expires_at: null,
      })
      .eq('id', business.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    )
  }
}