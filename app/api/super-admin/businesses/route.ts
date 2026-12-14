import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { verifySuperAdminToken } from '@/lib/auth'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('super_admin_session')?.value

    if (!verifySuperAdminToken(token)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: businesses, error } = await supabaseAdmin
      .from('businesses')
      .select('id, name, slug, email, status, created_at')
      .order('created_at', { ascending: false })

    if (error) throw error

    const { data: services } = await supabaseAdmin.from('services').select('business_id')
    const { data: bookings } = await supabaseAdmin.from('bookings').select('business_id')

    const serviceCounts: Record<string, number> = {}
    const bookingCounts: Record<string, number> = {}

    services?.forEach((s) => {
      serviceCounts[s.business_id] = (serviceCounts[s.business_id] || 0) + 1
    })
    bookings?.forEach((b) => {
      bookingCounts[b.business_id] = (bookingCounts[b.business_id] || 0) + 1
    })

    const list = (businesses || []).map((b) => ({
      ...b,
      services_count: serviceCounts[b.id] || 0,
      bookings_count: bookingCounts[b.id] || 0,
    }))

    return NextResponse.json({ success: true, businesses: list })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('super_admin_session')?.value

    if (!verifySuperAdminToken(token)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { businessId, status } = await req.json()

    if (!['active', 'suspended'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 })
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { error } = await supabaseAdmin
      .from('businesses')
      .update({ status })
      .eq('id', businessId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}