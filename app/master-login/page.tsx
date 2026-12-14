'use client'
import { useState } from 'react'

export default function MasterLoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/super-admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()

      if (data.success) {
        window.location.href = '/master'
      } else {
        setError(data.error || 'Login failed')
        setLoading(false)
      }
    } catch (err: any) {
      setError('Network error')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className="bg-[#111111] border border-zinc-800 p-8 rounded-2xl shadow-2xl w-full max-w-sm">
        <h1 className="text-2xl font-bold text-white mb-2 text-center">Master Admin</h1>
        <p className="text-zinc-400 text-sm mb-6 text-center">Platform owner access only.</p>

        {error && (
          <div className="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-3 rounded-lg mb-4 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white text-center focus:outline-none focus:border-indigo-500"
            placeholder="Enter Master Password"
          />
          <button
            disabled={loading}
            type="submit"
            className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-500 transition-colors"
          >
            {loading ? 'Checking...' : 'Unlock Master Panel'}
          </button>
        </form>
      </div>
    </div>
  )
}