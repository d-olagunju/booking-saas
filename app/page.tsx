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
          <div className="inline-block mb-6 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold tracking-wide">
            Multi-Tenant SaaS · Built for local businesses
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-br from-white to-zinc-500 text-transparent bg-clip-text pb-2">
            Stop losing money to no-shows.
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Give your customers a seamless way to book appointments online. Set your working hours,
            accept or reject requests, get instant Telegram alerts, and manage your schedule from one
            clean dashboard.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="w-full sm:w-auto bg-indigo-600 text-white font-bold py-4 px-8 rounded-xl hover:bg-indigo-500 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              Create Your Booking Page
            </Link>
            <Link href="/b/demo-shop" className="w-full sm:w-auto bg-zinc-900 border border-zinc-700 text-white font-bold py-4 px-8 rounded-xl hover:bg-zinc-800 transition-all">
              View Live Demo
            </Link>
          </div>
          <p className="mt-4 text-xs text-zinc-500">No credit card required. Setup takes 2 minutes.</p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-[#0d1117] border-y border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to run your schedule.</h2>
            <p className="text-zinc-400 max-w-2xl mx-auto">
              RealBookings is a real multi-tenant platform. Every business gets its own isolated
              workspace, custom link, and notification channel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-[#161b22] p-8 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-2xl mb-6">🔗</div>
              <h3 className="text-xl font-bold mb-3">Your Own Custom Link</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Get a unique booking page like <code className="text-indigo-400">/b/your-shop</code> that
                you can share on Instagram, WhatsApp, or your website.
              </p>
            </div>

            <div className="bg-[#161b22] p-8 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-2xl mb-6">⚡</div>
              <h3 className="text-xl font-bold mb-3">Instant Telegram Alerts</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Connect Telegram in one click. Get notified when a customer books, accepts, or
                cancels — straight to your phone.
              </p>
            </div>

            <div className="bg-[#161b22] p-8 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-2xl mb-6">📊</div>
              <h3 className="text-xl font-bold mb-3">Admin Dashboard</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Accept or reject requests, manage services, see Today's Schedule reminders, and
                track completed appointments.
              </p>
            </div>

            <div className="bg-[#161b22] p-8 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-2xl mb-6">🕒</div>
              <h3 className="text-xl font-bold mb-3">Working Hours</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Set opening and closing times. Customers can only book within those hours, and a
                service must finish before closing.
              </p>
            </div>

            <div className="bg-[#161b22] p-8 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-2xl mb-6">🚫</div>
              <h3 className="text-xl font-bold mb-3">No Double Bookings</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Overlap detection based on service duration, plus a unique database constraint so
                two customers can't grab the same slot.
              </p>
            </div>

            <div className="bg-[#161b22] p-8 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-2xl mb-6">🔐</div>
              <h3 className="text-xl font-bold mb-3">Secure Accounts</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Signed HttpOnly cookie sessions, hashed passwords, self-service password reset via
                Telegram, and a master control panel for the platform owner.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center">How it works</h2>
          <p className="text-zinc-400 text-center mb-12 max-w-2xl mx-auto">
            Three steps from signup to your first confirmed appointment.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-6">
              <p className="text-indigo-400 font-mono text-sm mb-2">STEP 1</p>
              <h3 className="text-lg font-bold mb-2">Create your business</h3>
              <p className="text-zinc-400 text-sm">
                Sign up with your business name, email, password, and pick your custom URL slug.
              </p>
            </div>
            <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-6">
              <p className="text-indigo-400 font-mono text-sm mb-2">STEP 2</p>
              <h3 className="text-lg font-bold mb-2">Add services & hours</h3>
              <p className="text-zinc-400 text-sm">
                Add each service with a price and duration, set your opening and closing time, and
                connect Telegram.
              </p>
            </div>
            <div className="bg-[#111111] border border-zinc-800 rounded-2xl p-6">
              <p className="text-indigo-400 font-mono text-sm mb-2">STEP 3</p>
              <h3 className="text-lg font-bold mb-2">Share your link</h3>
              <p className="text-zinc-400 text-sm">
                Send customers to <code className="text-indigo-400">/b/your-slug</code>. Accept or
                reject requests right from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 bg-[#0d1117] border-y border-zinc-800">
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
              <li className="flex items-center gap-3"><span className="text-indigo-500">✓</span> Telegram notifications</li>
              <li className="flex items-center gap-3"><span className="text-indigo-500">✓</span> Working hours & double-booking prevention</li>
              <li className="flex items-center gap-3"><span className="text-indigo-500">✓</span> Customer tracking & self-cancel</li>
            </ul>
            <Link href="/signup" className="block w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-zinc-200 transition-colors">
              Get Started Free
            </Link>
          </div>
        </div>
      </section>

      {/* Demo / Test credentials */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto bg-[#111111] border border-zinc-800 rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-4">Try the live demo</h2>
          <p className="text-zinc-400 text-sm mb-6">
            Explore both sides of the platform:
          </p>
          <div className="space-y-4 text-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-[#0a0a0a] border border-zinc-800 rounded-xl px-4 py-3">
              <span className="text-zinc-300">Customer booking page</span>
              <Link href="/b/demo-shop" className="text-indigo-400 font-mono hover:underline">
                /b/demo-shop
              </Link>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-[#0a0a0a] border border-zinc-800 rounded-xl px-4 py-3">
              <span className="text-zinc-300">Owner dashboard login</span>
              <span className="text-zinc-400 font-mono text-xs">
                demo@realbookings.com · demo1234
              </span>
            </div>
          </div>
          <p className="text-xs text-zinc-500 mt-4">
            Book an appointment as a customer, then log in as the owner and accept it. You'll see
            the booking move from Pending → Confirmed.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-10 text-center text-zinc-500 text-sm">
        <p>© 2026 RealBookings SaaS. Built by Abdulraheem Olagunju.</p>
      </footer>
    </div>
  )
}