import { createClient } from '@/lib/supabase/server'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import BookingWidget from '@/components/booking/BookingWidget'
import { ArrowLeft, MapPin, User, ShieldCheck } from 'lucide-react'
import Link from 'next/link'

export default async function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()

    // 1. Fetch Item Details
    const { data: item } = await supabase
        .from('items')
        .select('*, profiles(full_name, avatar_url, updated_at)')
        .eq('id', id)
        .single()

    if (!item) {
        notFound()
    }

    // 2. Fetch Existing Bookings for this item
    const { data: bookings } = await supabase
        .from('bookings')
        .select('start_date, end_date')
        .eq('item_id', id)
        .eq('status', 'confirmed')

    // Convert to Date objects for the calendar
    const bookedDates = bookings?.map(b => ({
        from: new Date(b.start_date),
        to: new Date(b.end_date)
    })) || []

    // 3. Get User Session
    const { data: { user } } = await supabase.auth.getUser()

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <Link href="/" className="inline-flex items-center text-sm text-white/60 hover:text-white mb-8 transition-colors">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to listings
            </Link>

            <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
                {/* Item Image & Details */}
                <div className="space-y-8">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl">
                        {item.image_url ? (
                            <Image
                                src={item.image_url}
                                alt={item.title}
                                fill
                                className="object-cover"
                                priority
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center text-white/20">
                                No image provided
                            </div>
                        )}
                    </div>

                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{item.title}</h1>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-white/60 mb-8 border-b border-white/10 pb-8">
                            <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                <span>San Francisco, CA</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-green-400" />
                                <span className="text-green-400">Verified Item</span>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-lg font-medium text-white">Description</h3>
                            <p className="text-base text-white/70 leading-relaxed">
                                {item.description}
                            </p>
                        </div>

                        <div className="mt-10 flex items-center gap-4 rounded-2xl bg-white/5 p-4 border border-white/10">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 font-bold text-xl">
                                {item.profiles?.full_name?.[0] || 'U'}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-white">Owner</p>
                                <p className="text-base font-semibold text-white">{item.profiles?.full_name || 'Anonymous User'}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-white/40">Member since</p>
                                <p className="text-sm text-white/60">{new Date(item.profiles?.updated_at || new Date()).getFullYear()}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Booking Sidebar */}
                <div className="mt-10 lg:mt-0">
                    <div className="sticky top-24">
                        <BookingWidget
                            itemId={item.id}
                            pricePerDay={item.price_per_day}
                            userId={user?.id}
                            bookedDates={bookedDates}
                        />

                        <div className="mt-6 text-center text-xs text-white/40">
                            <p>You won't be charged yet.</p>
                            <p className="mt-2">Report this listing</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
