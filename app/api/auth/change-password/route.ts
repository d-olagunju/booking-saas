import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import { verifyBusinessToken } from '@/lib/auth'

const hashPassword = (password: string) =>
  crypto.createHash('sha256').update(password).digest('hex')

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const businessId = verifyBusinessToken(cookieStore.get('business_session')?.value)

    if (!businessId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { currentPassword, newPassword } = await req.json()

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, error: 'Current and new password are required' },
        { status: 400 }
      )
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'New password must be at least 6 characters' },
        { status: 400 }
      )
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: business } = await supabaseAdmin
      .from('businesses')
      .select('id, password_hash, status')
      .eq('id', businessId)
      .single()

    if (!business || business.status !== 'active') {
      return NextResponse.json({ success: false, error: 'Account suspended' }, { status: 403 })
    }

    if (business.password_hash !== hashPassword(currentPassword)) {
      return NextResponse.json(
        { success: false, error: 'Current password is incorrect' },
        { status: 400 }
      )
    }

    const { error } = await supabaseAdmin
      .from('businesses')
      .update({ password_hash: hashPassword(newPassword) })
      .eq('id', businessId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    )
  }
}