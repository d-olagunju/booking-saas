'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

export default function TrackClient() {
  const params = useParams()
  const id = params.id as string
  const [booking, setBooking] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchBooking() {
      const res = await fetch(`/api/bookings/track/${id}`)
      const data = await res.json()
      if (data.success) {
        setBooking(data.booking)
      }
      setLoading(false)
    }
    fetchBooking()
  }, [id])

  if (loading) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">Loading...</div>
  if (!booking) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-rose-500 font-bold text-xl">Booking not found.</div>

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-4">
      <div className="bg-[#111111] border border-zinc-800 p-8 rounded-3xl shadow-2xl w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-white mb-2">Booking Status</h1>
        <p className="text-zinc-400 text-sm mb-8">{booking.businesses?.name || 'Business'}</p>

        <div className="mb-8">
          {booking.status === 'pending' && (
            <div className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-6 py-4 rounded-xl">
              <p className="font-bold text-lg mb-1">Pending Approval</p>
              <p className="text-sm">Waiting for the business to confirm your request.</p>
            </div>
          )}
          {booking.status === 'confirmed' && (
            <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-6 py-4 rounded-xl">
              <p className="font-bold text-lg mb-1">Confirmed!</p>
              <p className="text-sm">Your appointment has been accepted.</p>
            </div>
          )}
          {booking.status === 'completed' && (
            <div className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-6 py-4 rounded-xl">
              <p className="font-bold text-lg mb-1">Completed</p>
              <p className="text-sm">Thank you for your business!</p>
            </div>
          )}
          {booking.status === 'cancelled' && (
            <div className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-6 py-4 rounded-xl">
              <p className="font-bold text-lg mb-1">Cancelled</p>
              <p className="text-sm">This appointment was cancelled.</p>
            </div>
          )}
        </div>

        <div className="bg-[#0a0a0a] rounded-xl p-4 text-left space-y-2 border border-zinc-800 text-sm">
          <p className="flex justify-between"><span className="text-zinc-500">Service:</span> <span className="text-white font-medium">{booking.services?.name}</span></p>
          <p className="flex justify-between"><span className="text-zinc-500">Date:</span> <span className="text-white font-medium">{booking.booking_date}</span></p>
          <p className="flex justify-between"><span className="text-zinc-500">Time:</span> <span className="text-white font-medium">{booking.booking_time}</span></p>
          <p className="flex justify-between"><span className="text-zinc-500">Name:</span> <span className="text-white font-medium">{booking.customer_name}</span></p>
        </div>
      </div>
    </div>
  )
}