import { Suspense } from 'react'
import BookingClient from './BookingClient'

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">Loading...</div>}>
      <BookingClient />
    </Suspense>
  )
}