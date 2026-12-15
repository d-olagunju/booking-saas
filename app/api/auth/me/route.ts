import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { verifyBusinessToken } from '@/lib/auth'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('business_session')?.value
    const businessId = verifyBusinessToken(token)

    if (!businessId) {
      return NextResponse.json({ success: false }, { status: 401 })
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: business, error } = await supabaseAdmin
      .from('businesses')
      .select('id, name, slug, telegram_chat_id, status, work_start_time, work_end_time')
      .eq('id', businessId)
      .single()

    if (error || !business) {
      return NextResponse.json({ success: false }, { status: 401 })
    }

    if (business.status !== 'active') {
      return NextResponse.json(
        { success: false, error: 'Account suspended' },
        { status: 403 }
      )
    }

    return NextResponse.json({ success: true, business })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    )
  }
}