import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const { businessId, serviceId, name, phone, date, time, serviceName } =
      await req.json()

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Validate business is active
    const { data: business } = await supabaseAdmin
      .from('businesses')
      .select('telegram_chat_id, name, status')
      .eq('id', businessId)
      .single()

    if (!business) {
      return NextResponse.json(
        { success: false, error: 'Business not found' },
        { status: 404 }
      )
    }

    if (business.status !== 'active') {
      return NextResponse.json(
        { success: false, error: 'This business is currently unavailable.' },
        { status: 403 }
      )
    }

    // Validate service belongs to this business
    const { data: service } = await supabaseAdmin
      .from('services')
      .select('id, name')
      .eq('id', serviceId)
      .eq('business_id', businessId)
      .single()

    if (!service) {
      return NextResponse.json(
        { success: false, error: 'Invalid service.' },
        { status: 400 }
      )
    }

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

    if (business.telegram_chat_id && process.env.TELEGRAM_BOT_TOKEN) {
      const message = `📅 *New Booking Request!*\n\n👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n✂️ *Service:* ${service.name || serviceName}\n⏰ *Time:* ${date} at ${time}`

      await fetch(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: business.telegram_chat_id,
            text: message,
            parse_mode: 'Markdown',
          }),
        }
      ).catch((err) => console.log('Telegram error', err))
    }

    return NextResponse.json({ success: true, bookingId: booking.id })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    )
  }
}