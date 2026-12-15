import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const { email } = await req.json()

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      )
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: business } = await supabaseAdmin
      .from('businesses')
      .select('id, name, telegram_chat_id, status')
      .eq('email', email)
      .maybeSingle()

    // Don't reveal whether the email exists.
    // Return method only when we can actually send a code.
    if (!business || business.status !== 'active' || !business.telegram_chat_id) {
      return NextResponse.json({ success: true, method: 'none' })
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString()

    const { error } = await supabaseAdmin
      .from('businesses')
      .update({ reset_code: code, reset_code_expires_at: expiresAt })
      .eq('id', business.id)

    if (error) throw error

    if (process.env.TELEGRAM_BOT_TOKEN) {
      await fetch(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: business.telegram_chat_id,
            text: `🔐 *RealBookings Password Reset*\n\nYour reset code is:\n\n*${code}*\n\nThis code expires in 15 minutes. If you did not request this, ignore this message.`,
            parse_mode: 'Markdown',
          }),
        }
      ).catch((err) => console.log('Telegram error', err))
    }

    return NextResponse.json({ success: true, method: 'telegram' })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    )
  }
}