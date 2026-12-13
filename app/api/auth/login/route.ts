import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

const hashPassword = (password: string) => crypto.createHash('sha256').update(password).digest('hex')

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
      return NextResponse.json({ success: false, error: "Invalid email or password." })
    }

    if (business.password_hash !== hashPassword(password)) {
      return NextResponse.json({ success: false, error: "Invalid email or password." })
    }

    return NextResponse.json({ success: true, business: { id: business.id, name: business.name } })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}