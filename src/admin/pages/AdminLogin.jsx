
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Lock, Mail, Eye, EyeOff, ArrowLeft, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'

function AdminLogin() {
    const navigate = useNavigate()
    const { t } = useTranslation()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')

    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')

        if (!email.trim() || !password) {
            setError('Please enter your email and password.')
            return
        }

        setIsSubmitting(true)

        try {
            const { data, error: loginError } =
                await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                })

            if (loginError) throw loginError

            const { data: isAdmin, error: adminError } =
                await supabase.rpc('is_admin')

            if (adminError || isAdmin !== true) {
                await supabase.auth.signOut()
                throw new Error('You do not have permission to access the admin area.')
            }

            navigate('/admin', { replace: true })
        } catch (err) {
            setError(
                err.message === 'Invalid login credentials'
                    ? 'Incorrect email or password.'
                    : err.message || 'Unable to sign in. Please try again.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary transition-colors mb-8"
                >
                    <ArrowLeft size={16} />
                    Back to Shop
                </Link>

                <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xl">
                    <div className="text-center mb-8">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                            <Lock size={26} />
                        </div>

                        <h1 className="text-2xl font-bold">
                            Admin Login
                        </h1>

                        <p className="mt-2 text-sm text-muted">
                            Sign in to manage LMTH SHOP
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    autoComplete="username"
                                    required
                                    disabled={isSubmitting}
                                    className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm outline-none focus:border-primary"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                                />

                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    disabled={isSubmitting}
                                    className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-12 text-sm outline-none focus:border-primary"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />
                                    }
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500"
                            >
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-60"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-xs text-muted">
                        Authorized administrators only.
                    </p>
                </div>

                <p className="mt-6 text-center text-xs text-muted">
                    LMTH SHOP · Admin Panel
                </p>
            </div>
        </div>
    )
}

export default AdminLogin
