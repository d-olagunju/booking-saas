'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

type Booking = {
  id: string
  status: string
  booking_date: string
  booking_time: string
  customer_name: string
  customer_phone: string
  services?: { name: string; price?: number }
  businesses?: { name?: string }
}

function appointmentHasPassed(dateStr: string, timeStr: string): boolean {
  const iso = `${dateStr}T${timeStr}:00+01:00`
  const dt = new Date(iso)
  if (isNaN(dt.getTime())) return false
  return dt.getTime() < Date.now()
}

export default function TrackClient() {
  const params = useParams()
  const id = params.id as string

  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const [cancelMsg, setCancelMsg] = useState('')

  async function fetchBooking() {
    try {
      const res = await fetch(`/api/bookings/track/${id}`)
      const data = await res.json()

      if (data.success) {
        setBooking(data.booking)
        setError('')
      } else {
        setError(data.error || 'Booking not found')
      }
    } catch (err) {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBooking()
  }, [id])

  async function handleCancel() {
    if (!booking) return

    if (
      !confirm(
        'Are you sure you want to cancel this appointment? This cannot be undone.'
      )
    )
      return

    setCancelError('')
    setCancelMsg('')
    setIsCancelling(true)

    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: booking.id }),
      })
      const data = await res.json()

      if (data.success) {
        setCancelMsg('Your appointment has been cancelled.')
        await fetchBooking()
      } else {
        setCancelError(data.error || 'Failed to cancel booking')
      }
    } catch (err) {
      setCancelError('Network error. Try again.')
    } finally {
      setIsCancelling(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">
        Loading...
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-rose-500 font-bold text-xl">
        {error || 'Booking not found.'}
      </div>
    )
  }

  const hasPassed = appointmentHasPassed(
    booking.booking_date,
    booking.booking_time
  )
  const canCancel =
    (booking.status === 'pending' || booking.status === 'confirmed') &&
    !hasPassed

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-4">
      <div className="bg-[#111111] border border-zinc-800 p-8 rounded-3xl shadow-2xl w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-white mb-2">Booking Status</h1>
        <p className="text-zinc-400 text-sm mb-8">
          {booking.businesses?.name || 'Business'}
        </p>

        <div className="mb-8">
          {booking.status === 'pending' && (
            <div className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-6 py-4 rounded-xl">
              <p className="font-bold text-lg mb-1">Pending Approval</p>
              <p className="text-sm">
                Waiting for the business to confirm your request.
              </p>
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
          <p className="flex justify-between">
            <span className="text-zinc-500">Service:</span>{' '}
            <span className="text-white font-medium">
              {booking.services?.name}
            </span>
          </p>
          <p className="flex justify-between">
            <span className="text-zinc-500">Date:</span>{' '}
            <span className="text-white font-medium">{booking.booking_date}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-zinc-500">Time:</span>{' '}
            <span className="text-white font-medium">{booking.booking_time}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-zinc-500">Name:</span>{' '}
            <span className="text-white font-medium">
              {booking.customer_name}
            </span>
          </p>
        </div>

        {cancelError && (
          <div className="mt-6 bg-rose-500/10 text-rose-400 border border-rose-500/20 p-3 rounded-lg text-sm font-medium">
            {cancelError}
          </div>
        )}

        {cancelMsg && (
          <div className="mt-6 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-3 rounded-lg text-sm font-medium">
            {cancelMsg}
          </div>
        )}

        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={isCancelling}
            className="mt-6 w-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold py-3 rounded-xl hover:bg-rose-500 hover:text-white transition-colors disabled:opacity-60"
          >
            {isCancelling ? 'Cancelling...' : 'Cancel Appointment'}
          </button>
        )}

        {!canCancel &&
          (booking.status === 'pending' || booking.status === 'confirmed') &&
          hasPassed && (
            <p className="mt-6 text-xs text-zinc-500">
              This appointment time has already passed, so it can no longer be
              cancelled here.
            </p>
          )}

        <button
          onClick={() => {
            setLoading(true)
            fetchBooking()
          }}
          className="mt-4 text-zinc-400 hover:text-white underline text-sm"
        >
          Refresh Status
        </button>
      </div>
    </div>
  )
}