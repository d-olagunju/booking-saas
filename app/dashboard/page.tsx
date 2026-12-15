'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

type Service = { id: string; name: string; price: number; duration_minutes: number }
type Booking = {
  id: string
  customer_name: string
  customer_phone: string
  booking_date: string
  booking_time: string
  status: string
  services: { name: string; price: number }
}

export default function Dashboard() {
  const router = useRouter()
  const [businessId, setBusinessId] = useState<string | null>(null)
  const [businessName, setBusinessName] = useState('')
  const [businessSlug, setBusinessSlug] = useState('')
  const [isTelegramConnected, setIsTelegramConnected] = useState(false)

  const [services, setServices] = useState<Service[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [copied, setCopied] = useState(false)

  const [editingService, setEditingService] = useState<Service | null>(null)
  const [editName, setEditName] = useState('')
  const [editPrice, setEditPrice] = useState('')
  const [editDuration, setEditDuration] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)

  // Password
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMsg, setPasswordMsg] = useState('')
  const [passwordErr, setPasswordErr] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  // Working hours
  const [workStartTime, setWorkStartTime] = useState('09:00')
  const [workEndTime, setWorkEndTime] = useState('17:00')
  const [isSavingHours, setIsSavingHours] = useState(false)
  const [hoursMsg, setHoursMsg] = useState('')
  const [hoursErr, setHoursErr] = useState('')

  useEffect(() => {
    async function init() {
      const res = await fetch('/api/auth/me')
      if (!res.ok) {
        router.push('/login')
        return
      }
      const data = await res.json()
      if (!data.success) {
        router.push('/login')
        return
      }

      const biz = data.business
      setBusinessId(biz.id)
      setBusinessName(biz.name)
      setBusinessSlug(biz.slug)
      setIsTelegramConnected(!!biz.telegram_chat_id)
      setWorkStartTime(biz.work_start_time || '09:00')
      setWorkEndTime(biz.work_end_time || '17:00')

      await Promise.all([fetchServices(), fetchBookings()])
      setLoading(false)
    }
    init()
  }, [router])

  async function fetchServices() {
    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get' }),
      })
      const data = await res.json()
      if (data.success) setServices(data.services)
    } catch (err) {
      console.error(err)
    }
  }

  async function fetchBookings() {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get' }),
      })
      const data = await res.json()
      if (data.success) setBookings(data.bookings)
    } catch (err) {
      console.error(err)
    }
  }

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault()
    if (!businessId) return
    setIsAdding(true)

    const res = await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add',
        serviceData: { name, price: Number(price), duration: Number(duration) },
      }),
    })
    const data = await res.json()

    if (data.success) {
      setName('')
      setPrice('')
      setDuration('')
      fetchServices()
    } else {
      alert(data.error)
    }
    setIsAdding(false)
  }

  function openEditModal(service: Service) {
    setEditingService(service)
    setEditName(service.name)
    setEditPrice(service.price.toString())
    setEditDuration(service.duration_minutes.toString())
  }

  function closeEditModal() {
    setEditingService(null)
  }

  async function handleUpdateService(e: React.FormEvent) {
    e.preventDefault()
    if (!businessId || !editingService) return
    setIsUpdating(true)

    const res = await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update',
        serviceId: editingService.id,
        serviceData: { name: editName, price: Number(editPrice), duration: Number(editDuration) },
      }),
    })
    const data = await res.json()

    if (data.success) {
      closeEditModal()
      fetchServices()
    } else {
      alert(data.error)
    }
    setIsUpdating(false)
  }

  async function handleDeleteService(serviceId: string) {
    if (!confirm('Are you sure you want to delete this service? This cannot be undone.')) return

    const res = await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', serviceId }),
    })
    const data = await res.json()

    if (data.success) fetchServices()
    else alert(data.error)
  }

  async function updateBookingStatus(bookingId: string, newStatus: string) {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
    )
    await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_status', bookingId, status: newStatus }),
    })
  }

  function copyLink() {
    const url = `${window.location.origin}/b/${businessSlug}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setPasswordErr('')
    setPasswordMsg('')

    if (newPassword !== confirmPassword) {
      setPasswordErr('New passwords do not match.')
      return
    }

    if (newPassword.length < 6) {
      setPasswordErr('New password must be at least 6 characters.')
      return
    }

    setIsChangingPassword(true)
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const data = await res.json()

      if (data.success) {
        setPasswordMsg('Password updated successfully.')
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
      } else {
        setPasswordErr(data.error || 'Failed to change password')
      }
    } catch (err) {
      setPasswordErr('Network error. Try again.')
    } finally {
      setIsChangingPassword(false)
    }
  }

  async function handleSaveHours(e: React.FormEvent) {
    e.preventDefault()
    setHoursErr('')
    setHoursMsg('')
    setIsSavingHours(true)

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workStartTime, workEndTime }),
      })
      const data = await res.json()

      if (data.success) {
        setHoursMsg('Working hours updated.')
      } else {
        setHoursErr(data.error || 'Failed to update hours')
      }
    } catch (err) {
      setHoursErr('Network error. Try again.')
    } finally {
      setIsSavingHours(false)
    }
  }

  if (loading)
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        Loading...
      </div>
    )

  const todayStr = new Date().toISOString().split('T')[0]
  const todaysReminders = bookings.filter(
    (b) => b.status === 'confirmed' && b.booking_date === todayStr
  )

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <nav className="border-b border-zinc-800 bg-[#111111] px-6 py-4 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-xl">
            R
          </div>
          <span className="font-bold text-xl tracking-tight hidden sm:block">RealBookings</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-400">
            Logged in as <strong className="text-white">{businessName}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="text-sm bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg transition-colors"
          >
            Log out
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6 md:p-10">
        {todaysReminders.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 md:p-8 mb-10 shadow-lg">
            <h2 className="text-xl font-bold text-amber-400 mb-4 flex items-center gap-2">
              🔔 Today's Schedule ({todaysReminders.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {todaysReminders.map((b) => (
                <div
                  key={b.id}
                  className="bg-[#111111] border border-amber-500/30 p-4 rounded-xl"
                >
                  <p className="font-bold text-white mb-1">
                    {b.booking_time} - {b.customer_name}
                  </p>
                  <p className="text-sm text-zinc-400">{b.services?.name}</p>
                  <p className="text-sm text-amber-400 mt-2">{b.customer_phone}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-6 md:p-8 mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-xl font-bold text-indigo-400 mb-1">
              Your Public Booking Link
            </h2>
            <p className="text-zinc-400 text-sm">Share this link so customers can book.</p>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="bg-[#0a0a0a] border border-zinc-700 px-4 py-3 rounded-lg text-sm text-zinc-300 font-mono flex-1 md:flex-none truncate">
              realbookings.com/b/{businessSlug}
            </div>
            <button
              onClick={copyLink}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-3 rounded-lg transition-colors whitespace-nowrap"
            >
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-xl font-bold mb-4">Recent Bookings</h2>
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead className="bg-[#0d1117] border-b border-zinc-800">
                <tr>
                  <th className="p-4 font-semibold text-zinc-400 text-sm">Date & Time</th>
                  <th className="p-4 font-semibold text-zinc-400 text-sm">Customer</th>
                  <th className="p-4 font-semibold text-zinc-400 text-sm">Service</th>
                  <th className="p-4 font-semibold text-zinc-400 text-sm text-center">Status</th>
                  <th className="p-4 font-semibold text-zinc-400 text-sm text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-500">
                      No bookings yet. Share your link to get started!
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="p-4">
                        <p className="font-bold text-white">{booking.booking_date}</p>
                        <p className="text-sm text-zinc-400">{booking.booking_time}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-white">{booking.customer_name}</p>
                        <p className="text-sm text-zinc-400">{booking.customer_phone}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-medium text-zinc-200">{booking.services?.name}</p>
                        <p className="text-sm text-emerald-400">
                          ₦{booking.services?.price?.toLocaleString()}
                        </p>
                      </td>
                      <td className="p-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                            booking.status === 'completed'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : booking.status === 'confirmed'
                              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                              : booking.status === 'cancelled'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {booking.status === 'pending' && (
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                              className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded hover:bg-emerald-500 hover:text-white transition-colors font-bold"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                              className="text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 rounded hover:bg-rose-500 hover:text-white transition-colors font-bold"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {booking.status === 'confirmed' && (
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => updateBookingStatus(booking.id, 'completed')}
                              className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded hover:bg-indigo-500 hover:text-white transition-colors font-bold"
                            >
                              Complete
                            </button>
                            <button
                              onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                              className="text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 rounded hover:bg-rose-500 hover:text-white transition-colors font-bold"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="lg:col-span-1">
            <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-6 sticky top-24">
              <h2 className="text-lg font-bold mb-4">Add a Service</h2>
              <form onSubmit={handleAddService} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1 uppercase tracking-wide">
                    Service Name
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-zinc-700 p-2.5 rounded-lg text-white focus:outline-none focus:border-indigo-500 text-sm"
                    placeholder="e.g. Standard Haircut"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1 uppercase tracking-wide">
                    Price (₦)
                  </label>
                  <input
                    required
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-zinc-700 p-2.5 rounded-lg text-white focus:outline-none focus:border-indigo-500 text-sm"
                    placeholder="5000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1 uppercase tracking-wide">
                    Duration (mins)
                  </label>
                  <input
                    required
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-zinc-700 p-2.5 rounded-lg text-white focus:outline-none focus:border-indigo-500 text-sm"
                    placeholder="30"
                  />
                </div>
                <button
                  disabled={isAdding}
                  type="submit"
                  className="w-full bg-white text-black font-bold py-3 rounded-lg hover:bg-zinc-200 transition-colors mt-2"
                >
                  {isAdding ? 'Adding...' : 'Add Service'}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold mb-4">Your Services</h2>
            <div className="bg-[#111111] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0d1117] border-b border-zinc-800">
                  <tr>
                    <th className="p-4 font-semibold text-zinc-400 text-sm">Service Name</th>
                    <th className="p-4 font-semibold text-zinc-400 text-sm text-center">
                      Duration
                    </th>
                    <th className="p-4 font-semibold text-zinc-400 text-sm text-right">Price</th>
                    <th className="p-4 font-semibold text-zinc-400 text-sm text-center">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {services.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-zinc-500">
                        No services added yet. Add one on the left!
                      </td>
                    </tr>
                  ) : (
                    services.map((service) => (
                      <tr
                        key={service.id}
                        className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                      >
                        <td className="p-4 font-medium text-white">{service.name}</td>
                        <td className="p-4 text-center text-zinc-400 text-sm">
                          {service.duration_minutes} mins
                        </td>
                        <td className="p-4 text-right text-indigo-400 font-bold">
                          ₦{service.price.toLocaleString()}
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => openEditModal(service)}
                              className="text-xs bg-zinc-800 text-zinc-300 border border-zinc-700 px-3 py-1 rounded hover:bg-zinc-700 hover:text-white transition-colors font-bold"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteService(service.id)}
                              className="text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 rounded hover:bg-rose-500 hover:text-white transition-colors font-bold"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-xl font-bold mb-4">Business Hours</h2>
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-xl max-w-2xl">
            <p className="text-zinc-400 text-sm mb-6">
              Customers can only book within these hours. A service must finish by closing time.
            </p>

            {hoursErr && (
              <div className="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-3 rounded-lg mb-4 text-sm font-medium">
                {hoursErr}
              </div>
            )}

            {hoursMsg && (
              <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-3 rounded-lg mb-4 text-sm font-medium">
                {hoursMsg}
              </div>
            )}

            <form onSubmit={handleSaveHours} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-zinc-400 mb-1">
                    Opening Time
                  </label>
                  <input
                    required
                    type="time"
                    value={workStartTime}
                    onChange={(e) => {
                      setWorkStartTime(e.target.value)
                      setHoursErr('')
                      setHoursMsg('')
                    }}
                    className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-zinc-400 mb-1">
                    Closing Time
                  </label>
                  <input
                    required
                    type="time"
                    value={workEndTime}
                    onChange={(e) => {
                      setWorkEndTime(e.target.value)
                      setHoursErr('')
                      setHoursMsg('')
                    }}
                    className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                disabled={isSavingHours}
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-lg transition-colors"
              >
                {isSavingHours ? 'Saving...' : 'Save Hours'}
              </button>
            </form>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-xl font-bold mb-4">Notifications Settings</h2>
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-xl">
            <div className="max-w-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Telegram Alerts</h3>
                <p className="text-zinc-400 text-sm">
                  Get instant notifications on your phone when a customer books. Also used for
                  password resets.
                </p>
              </div>

              {isTelegramConnected ? (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-6 py-3 rounded-xl font-bold flex items-center gap-2">
                  <span className="text-xl">✓</span> Telegram Connected
                </div>
              ) : (
                <a
                  href={`https://t.me/${process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME}?start=${businessId}`}
                  target="_blank"
                  className="bg-[#229ED9] hover:bg-[#1d8dc2] text-white font-bold px-6 py-3 rounded-xl transition-colors whitespace-nowrap text-center"
                >
                  Connect Telegram
                </a>
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-4">Account Security</h2>
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-xl max-w-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Change Password</h3>

            {passwordErr && (
              <div className="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-3 rounded-lg mb-4 text-sm font-medium">
                {passwordErr}
              </div>
            )}

            {passwordMsg && (
              <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-3 rounded-lg mb-4 text-sm font-medium">
                {passwordMsg}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-zinc-400 mb-1">
                  Current Password
                </label>
                <input
                  required
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-zinc-400 mb-1">
                  New Password
                </label>
                <input
                  required
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                  placeholder="At least 6 characters"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-zinc-400 mb-1">
                  Confirm New Password
                </label>
                <input
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                disabled={isChangingPassword}
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-lg transition-colors"
              >
                {isChangingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {editingService && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111111] border border-zinc-700 rounded-2xl p-6 md:p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-6">Edit Service</h2>
            <form onSubmit={handleUpdateService} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1 uppercase tracking-wide">
                  Service Name
                </label>
                <input
                  required
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1 uppercase tracking-wide">
                  Price (₦)
                </label>
                <input
                  required
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1 uppercase tracking-wide">
                  Duration (mins)
                </label>
                <input
                  required
                  type="number"
                  value={editDuration}
                  onChange={(e) => setEditDuration(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  disabled={isUpdating}
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-500 transition-colors"
                >
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 bg-zinc-800 text-white font-bold py-3 rounded-lg hover:bg-zinc-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}