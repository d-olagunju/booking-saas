import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { verifyBusinessToken } from '@/lib/auth'

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/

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

    const { data: business } = await supabaseAdmin
      .from('businesses')
      .select('status')
      .eq('id', businessId)
      .single()

    if (!business || business.status !== 'active') {
      return NextResponse.json({ success: false, error: 'Account suspended' }, { status: 403 })
    }

    const { workStartTime, workEndTime } = await req.json()

    if (!workStartTime || !workEndTime) {
      return NextResponse.json(
        { success: false, error: 'Both opening and closing time are required.' },
        { status: 400 }
      )
    }

    if (!TIME_REGEX.test(workStartTime) || !TIME_REGEX.test(workEndTime)) {
      return NextResponse.json(
        { success: false, error: 'Invalid time format. Use HH:MM.' },
        { status: 400 }
      )
    }

    const [sh, sm] = workStartTime.split(':').map(Number)
    const [eh, em] = workEndTime.split(':').map(Number)

    if (sh * 60 + sm >= eh * 60 + em) {
      return NextResponse.json(
        { success: false, error: 'Opening time must be earlier than closing time.' },
        { status: 400 }
      )
    }

    const { error } = await supabaseAdmin
      .from('businesses')
      .update({
        work_start_time: workStartTime,
        work_end_time: workEndTime,
      })
      .eq('id', businessId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    )
  }
}