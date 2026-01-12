import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Calendar, Package, PlusCircle, Clock, CheckCircle } from 'lucide-react'
import Image from 'next/image'
import { format } from 'date-fns'

export default async function DashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch My Listings
    const { data: myListings } = await supabase
        .from('items')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })

    // Fetch My Rentals (Items I have booked)
    const { data: myRentals } = await supabase
        .from('bookings')
        .select('*, items(*, profiles(full_name))')
        .eq('renter_id', user.id)
        .order('start_date', { ascending: false })

    return (
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
                    <p className="mt-2 text-white/60">Manage your listings and view your upcoming trips.</p>
                </div>
                <Link
                    href="/list-item"
                    className="hidden sm:flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:scale-105 transition-all"
                >
                    <PlusCircle className="h-4 w-4" />
                    List New Item
                </Link>
            </div>

            <div className="space-y-16">
                {/* My Rentals Section */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <Calendar className="h-6 w-6 text-indigo-400" />
                        <h2 className="text-xl font-semibold text-white">My Rentals</h2>
                    </div>

                    {myRentals && myRentals.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {myRentals.map((rental: any) => (
                                <div key={rental.id} className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/5 transition-all hover:border-indigo-500/50">
                                    <div className="relative aspect-video w-full overflow-hidden bg-white/5">
                                        {rental.items?.image_url ? (
                                            <Image
                                                src={rental.items.image_url}
                                                alt={rental.items.title}
                                                fill
                                                className="object-cover transition-transform group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-white/20">No image</div>
                                        )}
                                        <div className="absolute top-4 right-4 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                                            {rental.status === 'confirmed' ? 'Confirmed' : rental.status}
                                        </div>
                                    </div>

                                    <div className="flex flex-1 flex-col p-6">
                                        <h3 className="text-lg font-semibold text-white mb-1">{rental.items?.title}</h3>
                                        <p className="text-sm text-white/40 mb-4">Owner: {rental.items?.profiles?.full_name}</p>

                                        <div className="mt-auto space-y-3">
                                            <div className="flex items-center gap-2 text-sm text-white/80">
                                                <Clock className="h-4 w-4 text-indigo-400" />
                                                <span>
                                                    {format(new Date(rental.start_date), 'MMM d')} - {format(new Date(rental.end_date), 'MMM d, yyyy')}
                                                </span>
                                            </div>
                                            <div className="border-t border-white/10 pt-3 flex justify-between items-center">
                                                <span className="text-sm text-white/60">Total Cost</span>
                                                <span className="text-lg font-bold text-white">${rental.total_price}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.01] p-12 text-center">
                            <p className="text-white/40">You haven't rented anything yet.</p>
                            <Link href="/" className="mt-2 inline-block text-indigo-400 hover:text-indigo-300">
                                Explore items to rent
                            </Link>
                        </div>
                    )}
                </section>

                {/* My Listings Section */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <Package className="h-6 w-6 text-indigo-400" />
                        <h2 className="text-xl font-semibold text-white">My Listings</h2>
                    </div>

                    {myListings && myListings.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {myListings.map((item: any) => (
                                <Link key={item.id} href={`/items/${item.id}`} className="group relative flex flex-col gap-4">
                                    <div className="aspect-square overflow-hidden rounded-3xl border border-white/10 bg-white/5 transition-all group-hover:border-indigo-500/50">
                                        {item.image_url ? (
                                            <img
                                                src={item.image_url}
                                                alt={item.title}
                                                className="h-full w-full object-cover transition-transform group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-white/20">No image</div>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-white group-hover:text-indigo-400 transition-colors">{item.title}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-sm text-white/60">${item.price_per_day}/day</span>
                                            <span className="h-1 w-1 rounded-full bg-white/20"></span>
                                            <div className="flex items-center gap-1 text-xs text-green-400">
                                                <CheckCircle className="h-3 w-3" />
                                                Active
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.01] p-12 text-center">
                            <p className="text-white/40">You don't have any listings.</p>
                            <Link href="/list-item" className="mt-2 inline-block text-indigo-400 hover:text-indigo-300">
                                Create a listing
                            </Link>
                        </div>
                    )}
                </section>
            </div>
        </div>
    )
}
