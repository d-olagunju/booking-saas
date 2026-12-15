import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: business, error } = await supabaseAdmin
      .from('businesses')
      .select('id, name, slug, status, work_start_time, work_end_time')
      .eq('slug', slug)
      .single()

    if (error || !business) {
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

    const { data: services, error: servicesError } = await supabaseAdmin
      .from('services')
      .select('id, name, price, duration_minutes')
      .eq('business_id', business.id)
      .order('created_at', { ascending: true })

    if (servicesError) throw servicesError

    return NextResponse.json({
      success: true,
      business,
      services: services || [],
    })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    )
  }
}