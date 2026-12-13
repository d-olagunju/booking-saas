import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-indigo-500/30 font-sans">
      
      {/* Navbar */}
      <nav className="border-b border-zinc-800 bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-xl">R</div>
            <span className="font-bold text-xl tracking-tight">RealBookings</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
              Log in
            </Link>
            <Link href="/signup" className="text-sm font-bold bg-white text-black px-4 py-2 rounded-lg hover:bg-zinc-200 transition-colors">
              Start Free Trial
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-br from-white to-zinc-500 text-transparent bg-clip-text pb-2">
            Stop losing money to no-shows.
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Give your customers a seamless way to book appointments online. Get instant Telegram notifications, manage your schedule, and grow your business.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="w-full sm:w-auto bg-indigo-600 text-white font-bold py-4 px-8 rounded-xl hover:bg-indigo-500 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              Create Your Booking Page
            </Link>
            <a href="https://booking-system-nu.vercel.app" target="_blank" className="w-full sm:w-auto bg-zinc-900 border border-zinc-700 text-white font-bold py-4 px-8 rounded-xl hover:bg-zinc-800 transition-all">
              View Live Demo
            </a>
          </div>
          <p className="mt-4 text-xs text-zinc-500">No credit card required. Setup takes 2 minutes.</p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-[#0d1117] border-y border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to run your schedule.</h2>
            <p className="text-zinc-400 max-w-2xl mx-auto">We've built the tools so you can focus on serving your customers, not managing spreadsheets.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#161b22] p-8 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-2xl mb-6">🔗</div>
              <h3 className="text-xl font-bold mb-3">Your Own Custom Link</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">Get a unique, branded booking page (e.g., realbookings.com/b/your-shop) to share on Instagram or WhatsApp.</p>
            </div>
            <div className="bg-[#161b22] p-8 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-2xl mb-6">⚡</div>
              <h3 className="text-xl font-bold mb-3">Instant Notifications</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">Connect your Telegram account. The moment a customer books, you get a notification on your phone.</p>
            </div>
            <div className="bg-[#161b22] p-8 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-2xl mb-6">📊</div>
              <h3 className="text-xl font-bold mb-3">Admin Dashboard</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">Easily track pending appointments, mark bookings as completed, and manage your daily schedule.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, transparent pricing.</h2>
          <p className="text-zinc-400 mb-12">Start for free, upgrade when you grow.</p>
          
          <div className="bg-[#111111] border border-zinc-800 rounded-3xl p-8 max-w-md mx-auto relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
            <h3 className="text-2xl font-bold text-white mb-2">Starter</h3>
            <div className="text-5xl font-extrabold mb-6">₦0<span className="text-xl text-zinc-500 font-medium">/month</span></div>
            <ul className="text-left space-y-4 mb-8 text-zinc-300">
              <li className="flex items-center gap-3"><span className="text-indigo-500">✓</span> Up to 50 bookings a month</li>
              <li className="flex items-center gap-3"><span className="text-indigo-500">✓</span> Custom booking link</li>
              <li className="flex items-center gap-3"><span className="text-indigo-500">✓</span> Telegram Notifications</li>
              <li className="flex items-center gap-3"><span className="text-indigo-500">✓</span> Admin Dashboard</li>
            </ul>
            <Link href="/signup" className="block w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-zinc-200 transition-colors">
              Get Started Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-10 text-center text-zinc-500 text-sm">
        <p>© 2026 RealBookings SaaS. Built by Abdulraheem Olagunju.</p>
      </footer>
    </div>
  )
}