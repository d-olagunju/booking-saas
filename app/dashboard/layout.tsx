import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyBusinessToken } from '@/lib/auth'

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

  return <>{children}</>
}