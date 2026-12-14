import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { verifyBusinessToken } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const businessId = verifyBusinessToken(cookieStore.get('business_session')?.value)

    if (!businessId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { telegramChatId } = await req.json()

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { error } = await supabaseAdmin
      .from('businesses')
      .update({ telegram_chat_id: telegramChatId })
      .eq('id', businessId)

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}