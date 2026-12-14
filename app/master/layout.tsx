import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifySuperAdminToken } from '@/lib/auth'

export const instant = false

export default async function MasterLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const token = cookieStore.get('super_admin_session')?.value

  if (!verifySuperAdminToken(token)) {
    redirect('/master-login')
  }

  return <>{children}</>
}