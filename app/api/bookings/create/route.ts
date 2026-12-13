import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const { businessId, serviceId, name, phone, date, time, serviceName } = await req.json()

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // 1. Create the booking
    const { data: booking, error } = await supabaseAdmin
      .from('bookings')
      .insert({
        business_id: businessId,
        service_id: serviceId,
        customer_name: name,
        customer_phone: phone,
        booking_date: date,
        booking_time: time,
      })
      .select()
      .single()

    if (error) throw error

    // 2. Get the business details to check for a Telegram Chat ID
    const { data: business } = await supabaseAdmin
      .from('businesses')
      .select('telegram_chat_id, name')
      .eq('id', businessId)
      .single()

    // 3. Send Telegram notification if they have it set up
    if (business?.telegram_chat_id && process.env.TELEGRAM_BOT_TOKEN) {
      const message = `📅 *New Booking Request!*\n\n👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n✂️ *Service:* ${serviceName}\n⏰ *Time:* ${date} at ${time}`

      await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: business.telegram_chat_id,
          text: message,
          parse_mode: 'Markdown'
        })
      }).catch(err => console.log("Telegram error", err))
    }

    return NextResponse.json({ success: true, bookingId: booking.id })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}