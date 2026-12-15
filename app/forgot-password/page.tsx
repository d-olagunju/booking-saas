'use client'
import { useState } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'none'>('request')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()

      if (!data.success) {
        setError(data.error || 'Something went wrong')
      } else if (data.method === 'telegram') {
        setStep('reset')
      } else {
        setStep('none')
      }
    } catch (err) {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword }),
      })
      const data = await res.json()

      if (data.success) {
        window.location.href = '/login?reset=1'
      } else {
        setError(data.error || 'Reset failed')
      }
    } catch (err) {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className="bg-[#111111] border border-zinc-800 p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h1 className="text-2xl font-bold text-white mb-2 text-center">Forgot Password</h1>
        <p className="text-zinc-400 text-sm mb-6 text-center">
          {step === 'request' && 'We will send a 6-digit code to your connected Telegram.'}
          {step === 'reset' && 'Enter the code from Telegram and your new password.'}
          {step === 'none' && 'No Telegram-connected account was found for that email.'}
        </p>

        {error && (
          <div className="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-3 rounded-lg mb-4 text-sm font-medium">
            {error}
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-zinc-400 mb-1">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                placeholder="you@example.com"
              />
            </div>
            <button
              disabled={loading}
              type="submit"
              className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-500 transition-colors"
            >
              {loading ? 'Sending...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm p-3 rounded-lg">
              Code sent to your Telegram. It expires in 15 minutes.
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-400 mb-1">6-digit Code</label>
              <input
                required
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white text-center text-xl tracking-widest focus:outline-none focus:border-indigo-500"
                placeholder="123456"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-400 mb-1">New Password</label>
              <input
                required
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                placeholder="At least 6 characters"
              />
            </div>
            <button
              disabled={loading}
              type="submit"
              className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-500 transition-colors"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
            <button
              type="button"
              onClick={() => { setStep('request'); setCode(''); setNewPassword(''); setError('') }}
              className="w-full text-sm text-zinc-400 hover:text-white underline"
            >
              Use a different email
            </button>
          </form>
        )}

        {step === 'none' && (
          <div className="space-y-4">
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm p-4 rounded-lg">
              <p className="mb-2">
                We could not send a code automatically. This usually means:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>No account exists with that email</li>
                <li>The account has not connected Telegram</li>
              </ul>
              <p className="mt-3">
                Please contact support / the Master Admin to reset your password for you.
              </p>
            </div>
            <button
              type="button"
              onClick={() => { setStep('request'); setError('') }}
              className="w-full bg-zinc-800 text-white font-bold py-3 rounded-lg hover:bg-zinc-700 transition-colors"
            >
              Try another email
            </button>
          </div>
        )}

        <p className="text-center text-sm text-zinc-500 mt-6">
          Remembered it? <Link href="/login" className="text-indigo-400 hover:underline">Back to login</Link>
        </p>
      </div>
    </div>
  )
}