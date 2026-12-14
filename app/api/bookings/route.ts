import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { verifyBusinessToken } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const businessId = verifyBusinessToken(cookieStore.get('business_session')?.value)

    if (!businessId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // HARDENED: re-check status on every request
    const { data: business } = await supabaseAdmin
      .from('businesses')
      .select('status')
      .eq('id', businessId)
      .single()

    if (!business || business.status !== 'active') {
      return NextResponse.json({ success: false, error: 'Account suspended' }, { status: 403 })
    }

    const { action, bookingId, status } = await req.json()

    if (action === 'get') {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .select('*, services(name, price)')
        .eq('business_id', businessId)
        .order('booking_date', { ascending: true })
        .order('booking_time', { ascending: true })

      if (error) throw error
      return NextResponse.json({ success: true, bookings: data })
    }

    if (action === 'update_status') {
      const { data: updatedBooking, error } = await supabaseAdmin
        .from('bookings')
        .update({ status })
        .eq('id', bookingId)
        .eq('business_id', businessId)
        .select('*, services(name), businesses(telegram_chat_id)')
        .single()

      if (error) throw error

      if (
        status === 'confirmed' &&
        updatedBooking?.businesses?.telegram_chat_id &&
        process.env.TELEGRAM_BOT_TOKEN
      ) {
        const message = `✅ *Appointment Accepted!*\n\n📅 *Date:* ${updatedBooking.booking_date}\n⏰ *Time:* ${updatedBooking.booking_time}\n👤 *Customer:* ${updatedBooking.customer_name}\n✂️ *Service:* ${updatedBooking.services.name}`

        await fetch(
          `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: updatedBooking.businesses.telegram_chat_id,
              text: message,
              parse_mode: 'Markdown',
            }),
          }
        ).catch((err) => console.log('Telegram error', err))
      }

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: false, error: 'Invalid action' })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}