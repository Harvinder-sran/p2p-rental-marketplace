'use client'

import Link from 'next/link'
import { ShoppingBag, Search, User, PlusCircle, LogOut } from 'lucide-react'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function Navbar() {
    const [user, setUser] = useState<any>(null)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
        }
        getUser()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
        })

        return () => subscription.unsubscribe()
    }, [supabase.auth])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.refresh()
    }

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/50 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-2 shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                            <ShoppingBag className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                            RentWave
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center relative group">
                        <Search className="absolute left-3 h-4 w-4 text-white/40 group-focus-within:text-indigo-400 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search items..."
                            className="h-10 w-64 rounded-full bg-white/5 pl-10 pr-4 text-sm text-white placeholder-white/30 border border-white/5 focus:border-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {user ? (
                        <>
                            <Link
                                href="/dashboard"
                                className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-300 hover:bg-indigo-500/20 transition-colors border-indigo-500/20"
                            >
                                <User className="h-4 w-4" />
                                Dashboard
                            </Link>

                            <Link
                                href="/list-item"
                                className="hidden sm:flex items-center gap-2 rounded-full bg-white text-black px-4 py-2 text-sm font-medium hover:bg-white/90 transition-colors"
                            >
                                <PlusCircle className="h-4 w-4" />
                                List Item
                            </Link>

                            <div className="flex items-center gap-3 pl-2 border-l border-white/10 ml-2">
                                <div className="hidden md:block text-right">
                                    <p className="text-sm font-medium text-white">
                                        {user.user_metadata?.full_name || 'User'}
                                    </p>
                                </div>
                                <button
                                    onClick={handleSignOut}
                                    className="rounded-full bg-white/5 p-2 text-white/40 hover:bg-white/10 hover:text-red-400 transition-colors"
                                    title="Sign Out"
                                >
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link href="/login" className="text-sm font-medium text-white/60 hover:text-white transition-colors">
                                Log in
                            </Link>
                            <Link
                                href="/signup"
                                className="rounded-full bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 transition-all hover:scale-105"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    )
}
