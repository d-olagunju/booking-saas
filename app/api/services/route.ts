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

    const { action, serviceData, serviceId } = await req.json()

    if (action === 'get') {
      const { data, error } = await supabaseAdmin
        .from('services')
        .select('*')
        .eq('business_id', businessId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return NextResponse.json({ success: true, services: data })
    }

    if (action === 'add') {
      const { error } = await supabaseAdmin.from('services').insert({
        business_id: businessId,
        name: serviceData.name,
        price: serviceData.price,
        duration_minutes: serviceData.duration,
      })

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    if (action === 'update') {
      const { error } = await supabaseAdmin
        .from('services')
        .update({
          name: serviceData.name,
          price: serviceData.price,
          duration_minutes: serviceData.duration,
        })
        .eq('id', serviceId)
        .eq('business_id', businessId)

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    if (action === 'delete') {
      const { error } = await supabaseAdmin
        .from('services')
        .delete()
        .eq('id', serviceId)
        .eq('business_id', businessId)

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: false, error: 'Invalid action' })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}