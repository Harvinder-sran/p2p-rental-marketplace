'use client'

import { useState } from 'react'
import { DayPicker, DateRange } from 'react-day-picker'
import { addDays, differenceInDays, format } from 'date-fns'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Loader2, Calendar as CalendarIcon, AlertCircle } from 'lucide-react'
import 'react-day-picker/dist/style.css'

interface BookingWidgetProps {
    itemId: string
    pricePerDay: number
    userId: string | undefined
    bookedDates: { from: Date; to: Date }[]
}

export default function BookingWidget({ itemId, pricePerDay, userId, bookedDates }: BookingWidgetProps) {
    const [range, setRange] = useState<DateRange | undefined>()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    // Calculate total price
    const days = range?.from && range?.to ? differenceInDays(range.to, range.from) + 1 : 0
    const totalPrice = days * pricePerDay

    const handleBook = async () => {
        if (!range?.from || !range?.to || !userId) return

        setLoading(true)
        setError(null)

        try {
            const startDate = range.from
            const endDate = range.to

            // 1. Double check availability via RPC
            const { data: isAvailable, error: rpcError } = await supabase.rpc('check_availability', {
                p_item_id: itemId,
                p_start_date: format(startDate, 'yyyy-MM-dd'),
                p_end_date: format(endDate, 'yyyy-MM-dd'),
            })

            if (rpcError) throw rpcError

            if (!isAvailable) {
                throw new Error('These dates are no longer available. Please choose another range.')
            }

            // 2. Create booking
            const { error: bookingError } = await supabase
                .from('bookings')
                .insert({
                    item_id: itemId,
                    renter_id: userId,
                    start_date: format(startDate, 'yyyy-MM-dd'),
                    end_date: format(endDate, 'yyyy-MM-dd'),
                    total_price: totalPrice,
                    status: 'confirmed'
                })

            if (bookingError) throw bookingError

            router.refresh()
            router.push('/dashboard')

        } catch (err: any) {
            console.error(err)
            setError(err.message || 'Failed to complete booking')
        } finally {
            setLoading(false)
        }
    }

    // Styles for the calendar to match dark theme
    const css = `
    .rdp {
      --rdp-cell-size: 40px;
      --rdp-accent-color: #4f46e5;
      --rdp-background-color: #60a5fa; 
      margin: 0;
    }
    .rdp-day_selected:not([disabled]), .rdp-day_selected:focus:not([disabled]), .rdp-day_selected:active:not([disabled]), .rdp-day_selected:hover:not([disabled]) {
      background-color: #4f46e5;
      color: white;
    }
    .rdp-day_selected:not([disabled]).rdp-day_range_middle {
      background-color: rgba(79, 70, 229, 0.2);
      color: white;
    }
    .rdp-button:hover:not([disabled]):not(.rdp-day_selected) {
      background-color: rgba(255,255,255,0.1);
    }
    .rdp-day_disabled {
      opacity: 0.25;
      text-decoration: line-through;
      cursor: not-allowed;
    }
  `

    if (!userId) {
        return (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
                <p className="text-white mb-4">Sign in to book this item</p>
                <button
                    onClick={() => router.push(`/login?next=/items/${itemId}`)}
                    className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
                >
                    Sign In
                </button>
            </div>
        )
    }

    return (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <style>{css}</style>
            <div className="mb-6 flex items-baseline justify-between">
                <span className="text-2xl font-bold text-white">${pricePerDay}</span>
                <span className="text-white/60">per day</span>
            </div>

            <div className="mb-6 flex justify-center rounded-xl bg-black/20 p-4">
                <DayPicker
                    mode="range"
                    selected={range}
                    onSelect={setRange}
                    disabled={[
                        { before: new Date() },
                        ...bookedDates
                    ]}
                    modifiersStyles={{
                        disabled: { color: 'gray' }
                    }}
                    className="text-white"
                />
            </div>

            <div className="space-y-4">
                <div className="flex justify-between text-sm">
                    <span className="text-white/60">Days</span>
                    <span className="text-white font-medium">{days > 0 ? days : '--'}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-white/60">Service fee</span>
                    <span className="text-white font-medium">$0</span>
                </div>
                <div className="border-t border-white/10 pt-4 flex justify-between items-center">
                    <span className="text-lg font-semibold text-white">Total</span>
                    <span className="text-lg font-bold text-white">${totalPrice > 0 ? totalPrice : '--'}</span>
                </div>
            </div>

            {error && (
                <div className="mt-4 flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">
                    <AlertCircle className="h-4 w-4" />
                    {error}
                </div>
            )}

            <button
                onClick={handleBook}
                disabled={!range?.from || !range?.to || loading}
                className="mt-6 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                    'Reserve dates'
                )}
            </button>
        </div>
    )
}
