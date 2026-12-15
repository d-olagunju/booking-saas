import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function appointmentHasPassed(dateStr: string, timeStr: string): boolean {
  // Nigeria is UTC+1 with no DST; treat booking date/time as WAT
  const iso = `${dateStr}T${timeStr}:00+01:00`
  const dt = new Date(iso)
  if (isNaN(dt.getTime())) return false
  return dt.getTime() < Date.now()
}

export async function POST(req: Request) {
  try {
    const { bookingId } = await req.json()

    if (!bookingId) {
      return NextResponse.json(
        { success: false, error: 'Missing bookingId' },
        { status: 400 }
      )
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: booking, error } = await supabaseAdmin
      .from('bookings')
      .select('*, services(name), businesses(name, telegram_chat_id)')
      .eq('id', bookingId)
      .single()

    if (error || !booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found' },
        { status: 404 }
      )
    }

    if (booking.status === 'cancelled') {
      return NextResponse.json(
        { success: false, error: 'This booking is already cancelled.' },
        { status: 400 }
      )
    }

    if (booking.status === 'completed') {
      return NextResponse.json(
        { success: false, error: 'This appointment is already completed.' },
        { status: 400 }
      )
    }

    if (appointmentHasPassed(booking.booking_date, booking.booking_time)) {
      return NextResponse.json(
        { success: false, error: 'This appointment time has already passed.' },
        { status: 400 }
      )
    }

    const { error: updateError } = await supabaseAdmin
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', bookingId)

    if (updateError) throw updateError

    // Notify business owner on Telegram
    if (
      booking.businesses?.telegram_chat_id &&
      process.env.TELEGRAM_BOT_TOKEN
    ) {
      const message = `❌ *Booking Cancelled by Customer*\n\n👤 *Name:* ${booking.customer_name}\n📞 *Phone:* ${booking.customer_phone}\n✂️ *Service:* ${booking.services?.name}\n⏰ *Time:* ${booking.booking_date} at ${booking.booking_time}`

      await fetch(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: booking.businesses.telegram_chat_id,
            text: message,
            parse_mode: 'Markdown',
          }),
        }
      ).catch((err) => console.log('Telegram error', err))
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    )
  }
}