'use client'
import { useEffect, useState } from 'react'

type Business = {
  id: string
  name: string
  slug: string
  email: string
  status: string
  created_at: string
  telegram_connected: boolean
  services_count: number
  bookings_count: number
}

export default function MasterPanel() {
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  async function fetchBusinesses() {
    try {
      const res = await fetch('/api/super-admin/businesses')
      if (res.status === 401) {
        window.location.href = '/master-login'
        return
      }
      const data = await res.json()
      if (data.success) setBusinesses(data.businesses)
      else setError(data.error || 'Failed to load')
    } catch (err: any) {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBusinesses()
  }, [])

  async function toggleStatus(business: Business) {
    const newStatus = business.status === 'active' ? 'suspended' : 'active'
    const message =
      newStatus === 'suspended'
        ? `Suspend ${business.name}? They will not be able to log in or receive bookings.`
        : `Reactivate ${business.name}?`

    if (!confirm(message)) return

    await fetch('/api/super-admin/businesses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ businessId: business.id, status: newStatus }),
    })

    fetchBusinesses()
  }

  async function resetPassword(business: Business) {
    if (!confirm(`Generate a temporary password for ${business.name}?`)) return

    const res = await fetch('/api/super-admin/businesses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reset_password',
        businessId: business.id,
      }),
    })

    const data = await res.json()

    if (!data.success) {
      alert(data.error || 'Failed to reset password')
      return
    }

    try {
      await navigator.clipboard.writeText(data.tempPassword)
    } catch {}

    alert(
      `Temporary password for ${business.name}:\n\n${data.tempPassword}\n\nCopy this and send it to the business owner. They can log in with it now.`
    )
  }

  async function resetTelegram(business: Business) {
    if (!confirm(`Disconnect Telegram for ${business.name}?`)) return

    const res = await fetch('/api/super-admin/businesses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reset_telegram',
        businessId: business.id,
      }),
    })

    const data = await res.json()
    if (!data.success) alert(data.error || 'Failed to reset Telegram')
    fetchBusinesses()
  }

  async function deleteBusiness(business: Business) {
    const typed = prompt(
      `This will permanently delete "${business.name}" and all its services and bookings.\n\nType the business name exactly to confirm:`
    )

    if (typed === null) return
    if (typed.trim() !== business.name) {
      alert('Name did not match. Deletion cancelled.')
      return
    }

    const res = await fetch('/api/super-admin/businesses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'delete_business',
        businessId: business.id,
      }),
    })

    const data = await res.json()
    if (!data.success) {
      alert(data.error || 'Failed to delete business')
      return
    }

    fetchBusinesses()
  }

  async function handleLogout() {
    await fetch('/api/auth/super-admin/logout', { method: 'POST' })
    window.location.href = '/master-login'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        Loading Master Panel...
      </div>
    )
  }

  const activeCount = businesses.filter((b) => b.status === 'active').length
  const suspendedCount = businesses.filter((b) => b.status === 'suspended').length
  const totalBookings = businesses.reduce((sum, b) => sum + b.bookings_count, 0)
  const totalServices = businesses.reduce((sum, b) => sum + b.services_count, 0)

  const filtered = businesses.filter((b) => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return true
    return (
      b.name.toLowerCase().includes(q) ||
      b.slug.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q)
    )
  })

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Master Control Panel</h1>
            <p className="text-zinc-400 text-sm mt-1">
              Manage all RealBookings businesses from here.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
          >
            Log out
          </button>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-5">
            <p className="text-zinc-400 text-xs mb-1">Businesses</p>
            <p className="text-3xl font-bold">{businesses.length}</p>
          </div>
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-5">
            <p className="text-zinc-400 text-xs mb-1">Active</p>
            <p className="text-3xl font-bold text-emerald-400">{activeCount}</p>
          </div>
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-5">
            <p className="text-zinc-400 text-xs mb-1">Suspended</p>
            <p className="text-3xl font-bold text-rose-400">{suspendedCount}</p>
          </div>
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-5">
            <p className="text-zinc-400 text-xs mb-1">Total Services</p>
            <p className="text-3xl font-bold text-indigo-400">{totalServices}</p>
          </div>
          <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-5">
            <p className="text-zinc-400 text-xs mb-1">Total Bookings</p>
            <p className="text-3xl font-bold text-amber-400">{totalBookings}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
          <h2 className="text-xl font-bold">All Businesses</h2>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, slug, or email..."
            className="bg-[#111111] border border-zinc-700 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 w-full sm:w-72"
          />
        </div>

        <div className="bg-[#111111] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1150px]">
            <thead className="bg-[#0d1117] border-b border-zinc-800">
              <tr>
                <th className="p-4 text-sm font-semibold text-zinc-400">Business</th>
                <th className="p-4 text-sm font-semibold text-zinc-400">Slug</th>
                <th className="p-4 text-sm font-semibold text-zinc-400">Email</th>
                <th className="p-4 text-sm font-semibold text-zinc-400 text-center">Telegram</th>
                <th className="p-4 text-sm font-semibold text-zinc-400 text-center">Services</th>
                <th className="p-4 text-sm font-semibold text-zinc-400 text-center">Bookings</th>
                <th className="p-4 text-sm font-semibold text-zinc-400 text-center">Status</th>
                <th className="p-4 text-sm font-semibold text-zinc-400 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-zinc-500">
                    {businesses.length === 0
                      ? 'No businesses have signed up yet.'
                      : 'No businesses match your search.'}
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="p-4 font-bold text-white">{b.name}</td>
                    <td className="p-4 text-zinc-300 font-mono text-sm">/b/{b.slug}</td>
                    <td className="p-4 text-zinc-400 text-sm">{b.email}</td>
                    <td className="p-4 text-center">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold border ${
                          b.telegram_connected
                            ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                            : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                        }`}
                      >
                        {b.telegram_connected ? 'Connected' : 'Not connected'}
                      </span>
                    </td>
                    <td className="p-4 text-center text-zinc-300">{b.services_count}</td>
                    <td className="p-4 text-center text-zinc-300">{b.bookings_count}</td>
                    <td className="p-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          b.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex flex-wrap justify-center gap-2">
                        <a
                          href={`/b/${b.slug}`}
                          target="_blank"
                          className="text-xs bg-zinc-800 text-zinc-300 border border-zinc-700 px-3 py-1 rounded hover:bg-zinc-700 hover:text-white font-bold"
                        >
                          View
                        </a>

                        <button
                          onClick={() => resetPassword(b)}
                          className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded hover:bg-amber-500 hover:text-white transition-colors font-bold"
                        >
                          Reset Password
                        </button>

                        {b.telegram_connected && (
                          <button
                            onClick={() => resetTelegram(b)}
                            className="text-xs bg-sky-500/10 text-sky-400 border border-sky-500/20 px-3 py-1 rounded hover:bg-sky-500 hover:text-white transition-colors font-bold"
                          >
                            Reset Telegram
                          </button>
                        )}

                        <button
                          onClick={() => toggleStatus(b)}
                          className={`text-xs px-3 py-1 rounded font-bold transition-colors ${
                            b.status === 'active'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white'
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white'
                          }`}
                        >
                          {b.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>

                        <button
                          onClick={() => deleteBusiness(b)}
                          className="text-xs bg-rose-600/20 text-rose-300 border border-rose-600/40 px-3 py-1 rounded hover:bg-rose-600 hover:text-white transition-colors font-bold"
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
  )
}