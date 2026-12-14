import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import { signBusinessId } from '@/lib/auth'

const hashPassword = (password: string) => crypto.createHash('sha256').update(password).digest('hex')

export async function POST(req: Request) {
  try {
    const { name, email, password, slug } = await req.json()

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: existing } = await supabaseAdmin
      .from('businesses')
      .select('id')
      .or(`email.eq.${email},slug.eq.${slug}`)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ success: false, error: "Email or Business URL is already taken." })
    }

    const { data: business, error } = await supabaseAdmin
      .from('businesses')
      .insert({
        name,
        email,
        slug,
        password_hash: hashPassword(password)
      })
      .select()
      .single()

    if (error) throw error

    const cookieStore = await cookies()
    cookieStore.set('business_session', signBusinessId(business.id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })

    return NextResponse.json({ success: true, business })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}