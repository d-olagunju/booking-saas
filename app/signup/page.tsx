'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [slug, setSlug] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, slug })
    })
    const data = await res.json()

    if (data.success) {
      localStorage.setItem('business_id', data.business.id)
      localStorage.setItem('business_name', data.business.name)
      localStorage.setItem('business_slug', data.business.slug)
      router.push('/dashboard')
    } else {
      setError(data.error)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className="bg-[#111111] border border-zinc-800 p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-zinc-400 text-sm">Start accepting bookings in minutes.</p>
        </div>
        
        {error && <div className="bg-rose-500/10 text-rose-400 p-3 rounded-lg mb-4 text-sm font-medium border border-rose-500/20">{error}</div>}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-zinc-400 mb-1">Business Name</label>
            <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500" placeholder="e.g. Emma's Barbershop" />
          </div>
          <div>
            <label className="block text-sm font-bold text-zinc-400 mb-1">Email</label>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500" placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-sm font-bold text-zinc-400 mb-1">Password</label>
            <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-[#0a0a0a] border border-zinc-700 p-3 rounded-lg text-white focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-bold text-zinc-400 mb-1">Your Booking URL</label>
            <div className="flex items-center bg-[#0a0a0a] border border-zinc-700 rounded-lg overflow-hidden focus-within:border-indigo-500 transition-colors">
              <span className="text-zinc-500 text-sm px-3 bg-zinc-900 border-r border-zinc-700 py-3">realbookings.com/b/</span>
              <input required type="text" value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))} className="flex-1 bg-transparent p-3 text-white focus:outline-none" placeholder="your-shop" />
            </div>
          </div>

          <button disabled={loading} type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-500 transition-colors mt-4">
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-500 mt-6">
          Already have an account? <Link href="/login" className="text-indigo-400 hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  )
}