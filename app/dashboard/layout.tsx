import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { verifyBusinessToken } from '@/lib/auth'

export const instant = false

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const token = cookieStore.get('business_session')?.value
  const businessId = verifyBusinessToken(token)

  if (!businessId) {
    redirect('/login')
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
    redirect('/login?disabled=1')
  }

  return <>{children}</>
}