import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const { action, businessId, serviceData, serviceId } = await req.json()

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // FETCH SERVICES
    if (action === 'get') {
      const { data, error } = await supabaseAdmin
        .from('services')
        .select('*')
        .eq('business_id', businessId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return NextResponse.json({ success: true, services: data })
    }

    // ADD NEW SERVICE
    if (action === 'add') {
      const { error } = await supabaseAdmin
        .from('services')
        .insert({
          business_id: businessId,
          name: serviceData.name,
          price: serviceData.price,
          duration_minutes: serviceData.duration
        })

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    // UPDATE EXISTING SERVICE
    if (action === 'update') {
      const { error } = await supabaseAdmin
        .from('services')
        .update({
          name: serviceData.name,
          price: serviceData.price,
          duration_minutes: serviceData.duration
        })
        .eq('id', serviceId)

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    // DELETE SERVICE
    if (action === 'delete') {
      const { error } = await supabaseAdmin
        .from('services')
        .delete()
        .eq('id', serviceId)

      if (error) throw error
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: false, error: "Invalid action" })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}