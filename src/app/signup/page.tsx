'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import Link from 'next/link'
import { Mail, Lock, User, Loader2, ArrowRight } from 'lucide-react'

const signupSchema = z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
})

type SignupForm = z.infer<typeof signupSchema>

export default function SignupPage() {
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    const { register, handleSubmit, formState: { errors } } = useForm<SignupForm>({
        resolver: zodResolver(signupSchema)
    })

    const onSubmit = async (values: SignupForm) => {
        setLoading(true)
        setError(null)

        const { data, error } = await supabase.auth.signUp({
            email: values.email,
            password: values.password,
            options: {
                data: {
                    full_name: values.fullName,
                },
                emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
        })

        if (error) {
            setError(error.message)
            setLoading(false)
        } else if (data.session) {
            // Auto-login successful
            router.refresh()
            router.push('/')
        } else {
            // Fallback for email confirmation required
            setSuccess(true)
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4">
                <div className="w-full max-w-md space-y-8 rounded-3xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-xl">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
                        <Mail className="h-8 w-8" />
                    </div>
                    <h2 className="text-3xl font-bold text-white">Check your email</h2>
                    <p className="text-white/40">We've sent a confirmation link to your email address.</p>
                    <button
                        onClick={() => router.push('/login')}
                        className="w-full rounded-xl bg-white/5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-all"
                    >
                        Return to login
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4">
            <div className="w-full max-w-md space-y-8 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl shadow-2xl">
                <div className="text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-white">Create account</h2>
                    <p className="mt-2 text-sm text-white/40">Start your journey with RentWave today</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/60 px-1">Full name</label>
                            <div className="relative group">
                                <User className="absolute left-3 top-3 h-5 w-5 text-white/20 group-focus-within:text-indigo-400 transition-colors" />
                                <input
                                    {...register('fullName')}
                                    type="text"
                                    className="w-full rounded-xl border border-white/5 bg-white/5 py-2.5 pl-10 pr-4 text-white placeholder-white/20 focus:border-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                                    placeholder="John Doe"
                                />
                            </div>
                            {errors.fullName && <p className="text-xs text-red-400 mt-1 px-1">{errors.fullName.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/60 px-1">Email address</label>
                            <div className="relative group">
                                <Mail className="absolute left-3 top-3 h-5 w-5 text-white/20 group-focus-within:text-indigo-400 transition-colors" />
                                <input
                                    {...register('email')}
                                    type="email"
                                    className="w-full rounded-xl border border-white/5 bg-white/5 py-2.5 pl-10 pr-4 text-white placeholder-white/20 focus:border-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                                    placeholder="name@example.com"
                                />
                            </div>
                            {errors.email && <p className="text-xs text-red-400 mt-1 px-1">{errors.email.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/60 px-1">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-3 top-3 h-5 w-5 text-white/20 group-focus-within:text-indigo-400 transition-colors" />
                                <input
                                    {...register('password')}
                                    type="password"
                                    className="w-full rounded-xl border border-white/5 bg-white/5 py-2.5 pl-10 pr-4 text-white placeholder-white/20 focus:border-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                            {errors.password && <p className="text-xs text-red-400 mt-1 px-1">{errors.password.message}</p>}
                        </div>
                    </div>

                    {error && (
                        <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-center">
                            <p className="text-sm text-red-400 font-medium">{error}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="group relative w-full flex items-center justify-center rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-black disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <>
                                Create account
                                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <p className="text-center text-sm text-white/40">
                    Already have an account?{' '}
                    <Link href="/login" className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    )
}
