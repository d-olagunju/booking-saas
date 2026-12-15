import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export async function POST(req: Request) {
  try {
    const {
      businessId,
      serviceId,
      name,
      phone,
      date,
      time,
      serviceName,
      tzOffset,
    } = await req.json()

    if (!businessId || !serviceId || !name || !phone || !date || !time) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields.' },
        { status: 400 }
      )
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // 1. Validate business is active & get hours
    const { data: business } = await supabaseAdmin
      .from('businesses')
      .select('telegram_chat_id, name, status, work_start_time, work_end_time')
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

    // 2. Validate service and get duration
    const { data: service } = await supabaseAdmin
      .from('services')
      .select('id, name, duration_minutes')
      .eq('id', serviceId)
      .eq('business_id', businessId)
      .single()

    if (!service) {
      return NextResponse.json(
        { success: false, error: 'Invalid service.' },
        { status: 400 }
      )
    }

    const duration = service.duration_minutes || 30

    // 3. Reject past date/time (using client's timezone offset)
    const safeOffset = typeof tzOffset === 'number' ? tzOffset : 0
    const [y, mo, d] = date.split('-').map(Number)
    const [hh, mm] = time.split(':').map(Number)
    const bookingUtcMs =
      Date.UTC(y, mo - 1, d, hh, mm) + safeOffset * 60000

    if (bookingUtcMs < Date.now()) {
      return NextResponse.json(
        {
          success: false,
          error:
            'You cannot book a time in the past. Please choose a future date/time.',
        },
        { status: 400 }
      )
    }

    // 4. Validate working hours
    const workStartStr = business.work_start_time || '09:00'
    const workEndStr = business.work_end_time || '17:00'

    const workStart = timeToMinutes(workStartStr)
    const workEnd = timeToMinutes(workEndStr)
    const requestedStart = timeToMinutes(time)
    const requestedEnd = requestedStart + duration

    if (requestedStart < workStart) {
      return NextResponse.json(
        {
          success: false,
          error: `This business opens at ${workStartStr}. Please choose a later time.`,
        },
        { status: 400 }
      )
    }

    if (requestedEnd > workEnd) {
      return NextResponse.json(
        {
          success: false,
          error: `This service (${duration} mins) would end after closing time (${workEndStr}). Please choose an earlier time.`,
        },
        { status: 400 }
      )
    }

    // 5. Overlap check against active bookings on the same date
    const { data: existingBookings } = await supabaseAdmin
      .from('bookings')
      .select('id, booking_time, services(duration_minutes)')
      .eq('business_id', businessId)
      .eq('booking_date', date)
      .in('status', ['pending', 'confirmed'])

    for (const b of existingBookings || []) {
      const bStart = timeToMinutes(b.booking_time)
      const bDuration = (b as any).services?.duration_minutes || 30
      const bEnd = bStart + bDuration

      if (requestedStart < bEnd && requestedEnd > bStart) {
        return NextResponse.json(
          {
            success: false,
            error: `That time overlaps with an existing booking (${b.booking_time} – ${minutesToTime(
              bEnd
            )}). Please choose another time.`,
          },
          { status: 409 }
        )
      }
    }

    // 6. Insert booking (unique partial index also guards exact duplicates)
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

    if (error) {
      if ((error as any).code === '23505') {
        return NextResponse.json(
          {
            success: false,
            error:
              'That time slot was just booked. Please choose another time.',
          },
          { status: 409 }
        )
      }
      throw error
    }

    // 7. Telegram notification
    if (business.telegram_chat_id && process.env.TELEGRAM_BOT_TOKEN) {
      const message = `📅 *New Booking Request!*\n\n👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n✂️ *Service:* ${
        service.name || serviceName
      }\n⏰ *Time:* ${date} at ${time}`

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