import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('*, services(name, price), businesses(name)')
      .eq('id', id)
      .single()

    if (error) throw error
    
    return NextResponse.json({ success: true, booking: data })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}