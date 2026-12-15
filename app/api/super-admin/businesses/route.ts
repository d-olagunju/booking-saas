import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import { verifySuperAdminToken } from '@/lib/auth'

const hashPassword = (password: string) =>
  crypto.createHash('sha256').update(password).digest('hex')

function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  let out = ''
  for (let i = 0; i < 10; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return `RB-${out}`
}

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
      .select('id, name, slug, email, status, created_at, telegram_chat_id')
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
      telegram_connected: !!b.telegram_chat_id,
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

    const body = await req.json()
    const { action, businessId, status, newPassword } = body

    if (!businessId) {
      return NextResponse.json({ success: false, error: 'Missing businessId' }, { status: 400 })
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // PASSWORD RESET
    if (action === 'reset_password') {
      const tempPassword = newPassword?.trim() || generateTempPassword()

      const { data: business, error } = await supabaseAdmin
        .from('businesses')
        .update({ password_hash: hashPassword(tempPassword) })
        .eq('id', businessId)
        .select('id, name')
        .single()

      if (error) throw error

      return NextResponse.json({
        success: true,
        tempPassword,
        business,
      })
    }

    // RESET TELEGRAM CONNECTION
    if (action === 'reset_telegram') {
      const { error } = await supabaseAdmin
        .from('businesses')
        .update({ telegram_chat_id: null })
        .eq('id', businessId)

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    // DELETE BUSINESS + CHILD DATA
    if (action === 'delete_business') {
      const { data: business, error: findError } = await supabaseAdmin
        .from('businesses')
        .select('id, name')
        .eq('id', businessId)
        .single()

      if (findError || !business) {
        return NextResponse.json(
          { success: false, error: 'Business not found' },
          { status: 404 }
        )
      }

      // Delete child rows first to avoid FK constraint issues
      const { error: bookingsErr } = await supabaseAdmin
        .from('bookings')
        .delete()
        .eq('business_id', businessId)
      if (bookingsErr) throw bookingsErr

      const { error: servicesErr } = await supabaseAdmin
        .from('services')
        .delete()
        .eq('business_id', businessId)
      if (servicesErr) throw servicesErr

      const { error: bizErr } = await supabaseAdmin
        .from('businesses')
        .delete()
        .eq('id', businessId)
      if (bizErr) throw bizErr

      return NextResponse.json({ success: true })
    }

    // STATUS TOGGLE
    if (!['active', 'suspended'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 })
    }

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