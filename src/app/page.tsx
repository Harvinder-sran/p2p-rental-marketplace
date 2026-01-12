import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ArrowRight, Star, Shield, Clock, ShoppingBag } from 'lucide-react'

export default async function Home() {
  const supabase = await createClient()
  const { data: items } = await supabase
    .from('items')
    .select('*, profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(8)

  return (
    <div className="flex flex-col gap-20 pb-20">
      {/* Hero Section */}
      <section className="relative px-6 pt-20 pb-32 lg:px-8 overflow-hidden">
        <div className="mx-auto max-w-7xl relative z-10">
          <div className="text-center">
            <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-7xl bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
              Rent anything from <br />
              <span className="text-indigo-500">anyone, anywhere.</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-white/60 max-w-2xl mx-auto">
              Join the world's most trusted peer-to-peer rental marketplace.
              Find high-quality gear, tools, and equipment at a fraction of the cost.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="/signup"
                className="rounded-full bg-indigo-600 px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:scale-105 transition-all flex items-center gap-2 group"
              >
                Get Started
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="#explore" className="text-sm font-semibold leading-6 text-white hover:text-indigo-400 transition-colors">
                Explore items <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 left-1/2 -z-10 h-[600px] w-full -translate-x-1/2 bg-gradient-to-b from-indigo-500/10 to-transparent" />
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="group rounded-3xl border border-white/5 bg-white/[0.02] p-8 hover:bg-white/[0.05] transition-all">
            <Shield className="h-10 w-10 text-indigo-400 mb-4" />
            <h3 className="text-lg font-semibold text-white">Secure Payments</h3>
            <p className="mt-2 text-white/40 text-sm">Every transaction is protected by our industry-leading security protocols.</p>
          </div>
          <div className="group rounded-3xl border border-white/5 bg-white/[0.02] p-8 hover:bg-white/[0.05] transition-all text-center">
            <Star className="h-10 w-10 text-indigo-400 mb-4 mx-auto" />
            <h3 className="text-lg font-semibold text-white">Verified Users</h3>
            <p className="mt-2 text-white/40 text-sm">Rent with confidence from our community of verified owners and renters.</p>
          </div>
          <div className="group rounded-3xl border border-white/5 bg-white/[0.02] p-8 hover:bg-white/[0.05] transition-all text-right">
            <Clock className="h-10 w-10 text-indigo-400 mb-4 ml-auto" />
            <h3 className="text-lg font-semibold text-white">Real-time Booking</h3>
            <p className="mt-2 text-white/40 text-sm">Instant checks for availability ensure you never get double-booked.</p>
          </div>
        </div>
      </section>

      {/* Items Grid */}
      <section id="explore" className="mx-auto max-w-7xl px-6 lg:px-8 scroll-mt-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-white">Latest Listings</h2>
            <p className="mt-2 text-white/40 text-sm">Fresh arrivals from across the community.</p>
          </div>
          <Link href="/items" className="text-sm font-medium text-indigo-400 hover:text-indigo-300">
            View all items
          </Link>
        </div>

        {items && items.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <Link key={item.id} href={`/items/${item.id}`} className="group relative flex flex-col gap-4">
                <div className="aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl transition-all group-hover:scale-[1.02] group-hover:border-indigo-500/50">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-white/10 italic text-sm">
                      No photo provided
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                    <span className="text-white text-sm font-medium">Quick View</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-semibold text-white group-hover:text-indigo-400 transition-colors uppercase tracking-wider">{item.title}</h3>
                    <p className="text-xs font-bold text-white bg-indigo-600 px-2 py-1 rounded-lg shadow-lg shadow-indigo-600/20">
                      ${item.price_per_day}<span className="text-[10px] font-normal text-white/60">/day</span>
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-white/40">{item.profiles?.full_name || 'Anonymous'}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.01] py-20 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-white/10 mb-4" />
            <p className="text-white/40">No items available yet. Be the first to list one!</p>
            <Link href="/list-item" className="mt-4 inline-block text-indigo-400 font-medium hover:text-indigo-300">
              List an item →
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}
