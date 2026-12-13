import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const { action, businessId, bookingId, status } = await req.json()

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // FETCH BOOKINGS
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

    // UPDATE STATUS
    if (action === 'update_status') {
      const { error } = await supabaseAdmin
        .from('bookings')
        .update({ status })
        .eq('id', bookingId)

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: false, error: "Invalid action" })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}