import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // We only care about new messages
    if (body.message && body.message.text) {
      const text = body.message.text
      const chatId = body.message.chat.id

      // Check if the message is our deep-link command: /start <business_id>
      if (text.startsWith('/start ')) {
        const businessId = text.split(' ')[1]

        const supabaseAdmin = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        // Find the business and update their Chat ID
        const { data: business, error } = await supabaseAdmin
          .from('businesses')
          .update({ telegram_chat_id: chatId.toString() })
          .eq('id', businessId)
          .select()
          .single()

        if (business && !error) {
          // Send a success message back to the business owner
          await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: `✅ *Success!*\n\nYour RealBookings account for *${business.name}* is now connected. You will receive instant notifications here when customers book an appointment.`,
              parse_mode: 'Markdown'
            })
          })
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error("Webhook Error:", err)
    return NextResponse.json({ success: false })
  }
}