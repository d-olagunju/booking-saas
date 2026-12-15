'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

type Service = { id: string; name: string; price: number; duration_minutes: number }
type Business = {
  id: string
  name: string
  slug: string
  status: string
  work_start_time?: string
  work_end_time?: string
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function getLocalToday() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function getLocalNowTime() {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function BookingClient() {
  const params = useParams()
  const slug = params.slug as string

  const [business, setBusiness] = useState<Business | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedService, setSelectedService] = useState<Service | null>(null)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [bookingId, setBookingId] = useState('')
  const [bookingError, setBookingError] = useState('')

  useEffect(() => {
    async function fetchBusinessData() {
      if (!slug) return

      try {
        const res = await fetch(`/api/public/business/${slug}`)
        const data = await res.json()

        if (!data.success) {
          setError(data.error || 'Business not found')
          setLoading(false)
          return
        }

        setBusiness(data.business)
        setServices(data.services || [])
      } catch (err) {
        setError('Failed to load business.')
      } finally {
        setLoading(false)
      }
    }

    fetchBusinessData()
  }, [slug])

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedService || !business) return
    setBookingError('')
    setIsSubmitting(true)

    try {
      const res = await fetch('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: business.id,
          serviceId: selectedService.id,
          name,
          phone,
          date,
          time,
          serviceName: selectedService.name,
          tzOffset: new Date().getTimezoneOffset(),
        }),
      })
      const data = await res.json()

      if (data.success) {
        setBookingId(data.bookingId)
        setSuccess(true)
      } else {
        setBookingError(data.error || 'Something went wrong. Please try again.')
      }
    } catch (err: any) {
      setBookingError('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">
        Loading...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center text-white p-4 text-center">
        <h1 className="text-4xl font-bold mb-4">Unavailable</h1>
        <p className="text-zinc-400">{error}</p>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-4 text-center">
        <div className="text-6xl mb-6">🎉</div>
        <h1 className="text-4xl font-bold text-white mb-2">Request Sent!</h1>
        <p className="text-zinc-400 mb-8 max-w-md">
          Your appointment request for{' '}
          <strong className="text-indigo-400">{selectedService?.name}</strong> at{' '}
          <strong className="text-white">{business?.name}</strong> has been sent to the
          business owner.
        </p>

        <div className="bg-[#111111] border border-zinc-800 p-6 rounded-2xl w-full max-w-md mb-8">
          <p className="text-sm text-zinc-400 mb-4">
            Bookmark this link to check your status once they accept:
          </p>
          <a
            href={`/track/${bookingId}`}
            className="block w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-colors"
          >
            Track My Booking
          </a>
        </div>

        <button
          onClick={() => {
            setSuccess(false)
            setSelectedService(null)
            setName('')
            setPhone('')
            setDate('')
            setTime('')
            setBookingId('')
            setBookingError('')
            window.location.reload()
          }}
          className="text-zinc-400 hover:text-white underline text-sm"
        >
          Book Another Appointment
        </button>
      </div>
    )
  }

  const localToday = getLocalToday()
  const localNowTime = getLocalNowTime()
  const timeMin = date === localToday ? localNowTime : undefined

  return (
    <div className="min-h-screen bg-[#0a0a0a] py-12 px-4 text-white">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-br from-white to-zinc-500 text-transparent bg-clip-text pb-2">
            {business?.name}
          </h1>
          <p className="text-zinc-400 text-lg">
            Select a service below to book your appointment.
          </p>
          {business?.work_start_time && business?.work_end_time && (
            <p className="text-zinc-500 text-sm mt-2">
              Open daily from {business.work_start_time} to {business.work_end_time}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white mb-4">Our Services</h2>
            {services.length === 0 ? (
              <div className="text-zinc-500 bg-[#111111] border border-zinc-800 p-6 rounded-2xl">
                This business hasn't added any services yet.
              </div>
            ) : (
              services.map((service) => (
                <div
                  key={service.id}
                  onClick={() => {
                    setSelectedService(service)
                    setBookingError('')
                  }}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                    selectedService?.id === service.id
                      ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.2)]'
                      : 'border-zinc-800 bg-[#111111] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-white text-lg">{service.name}</h3>
                      <p className="text-sm text-zinc-400">
                        {service.duration_minutes} mins
                      </p>
                    </div>
                    <div className="font-bold text-indigo-400 text-xl">
                      ₦{service.price.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="bg-[#111111] border border-zinc-800 p-8 rounded-2xl shadow-2xl h-fit">
            <h2 className="text-xl font-bold text-white mb-6">Your Details</h2>

            {!selectedService ? (
              <div className="text-center py-16 text-zinc-500 border-2 border-dashed border-zinc-800 rounded-xl">
                <p>Select a service from the left.</p>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-5">
                <div className="bg-indigo-500/10 p-4 rounded-xl text-indigo-300 text-sm border border-indigo-500/20 mb-2">
                  Booking: <strong>{selectedService.name}</strong>
                </div>

                <div>
                  <label className="block text-sm font-bold text-zinc-400 mb-2">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    placeholder="e.g. John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-zinc-400 mb-2">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    placeholder="e.g. 08012345678"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-zinc-400 mb-2">
                      Date
                    </label>
                    <input
                      required
                      type="date"
                      min={localToday}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value)
                        setBookingError('')
                      }}
                      className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-400 mb-2">
                      Time
                    </label>
                    <input
                      required
                      type="time"
                      min={timeMin}
                      value={time}
                      onChange={(e) => {
                        setTime(e.target.value)
                        setBookingError('')
                      }}
                      className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>

                {bookingError && (
                  <div className="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-3 rounded-lg text-sm font-medium">
                    {bookingError}
                  </div>
                )}

                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-500 transition-colors mt-4 shadow-lg shadow-indigo-500/25 disabled:opacity-60"
                >
                  {isSubmitting ? 'Requesting...' : 'Request Booking'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}