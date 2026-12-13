import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

const hashPassword = (password: string) => crypto.createHash('sha256').update(password).digest('hex')

export async function POST(req: Request) {
  try {
    const { name, email, password, slug } = await req.json()

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseKey) {
      console.error("Missing Environment Variables!")
      return NextResponse.json({ success: false, error: "Server configuration error. Check .env.local" })
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseKey)

    // Check if email or slug already exists
    const { data: existing, error: checkError } = await supabaseAdmin
      .from('businesses')
      .select('id')
      .or(`email.eq.${email},slug.eq.${slug}`)
      .single()

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116 means no rows found, which is fine
      console.error("Supabase Check Error:", checkError)
      return NextResponse.json({ success: false, error: checkError.message })
    }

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

    if (error) {
      console.error("Supabase Insert Error:", error)
      return NextResponse.json({ success: false, error: error.message })
    }

    return NextResponse.json({ success: true, business })
  } catch (err: any) {
    console.error("Server Crash:", err)
    return NextResponse.json({ success: false, error: err.message })
  }
}