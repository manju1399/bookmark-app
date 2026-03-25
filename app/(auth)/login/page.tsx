'use client'

import { createClient } from '@/lib/supabaseClient'
import { useState, useEffect } from 'react'
import { Bookmark, Loader2, Sparkles } from 'lucide-react'

export default function LoginPage() {
    const [loading, setLoading] = useState(false)
    const [titleText, setTitleText] = useState('')
    const fullText = "Smart Bookmark App"
    const supabase = createClient()

    useEffect(() => {
        let i = 0
        const timer = setInterval(() => {
            if (i <= fullText.length) {
                setTitleText(fullText.slice(0, i))
                i++
            } else {
                clearInterval(timer)
            }
        }, 100)
        return () => clearInterval(timer)
    }, [])

    const handleGoogleLogin = async () => {
        try {
            setLoading(true)
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                },
            })
            if (error) throw error
        } catch (error) {
            const msg = error instanceof Error ? error.message : (error as { error_description?: string })?.error_description || 'An error occurred'
            alert(msg)
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
            {/* Ambient Background Glows */}
            <div className="absolute top-[20%] left-[20%] w-72 h-72 md:w-96 md:h-96 bg-blue-400/20 dark:bg-blue-600/20 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-[20%] right-[20%] w-72 h-72 md:w-96 md:h-96 bg-purple-400/20 dark:bg-purple-600/20 rounded-full blur-[100px] pointer-events-none" />

            <div className="max-w-md w-full space-y-8 p-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/40 dark:border-white/5 z-10 animate-in fade-in zoom-in-95 duration-1000 relative">
                <div className="flex flex-col items-center">
                    <div className="relative group mb-6">
                        <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-300"></div>
                        <div className="relative bg-white dark:bg-gray-800 p-4 rounded-full ring-1 ring-gray-200/50 dark:ring-white/10">
                            <Bookmark className="h-8 w-8 text-blue-600 dark:text-blue-400" strokeWidth={1.5} />
                        </div>
                    </div>
                    
                    <h2 className="text-center text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 min-h-[40px] tracking-tight flex items-center justify-center">
                        {titleText}
                        <span className="inline-block w-[3px] h-8 ml-1 bg-blue-500 animate-pulse rounded-full opacity-80"></span>
                    </h2>
                    
                    <p className="mt-4 text-center text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-yellow-500" />
                        Save your favorite URLs instantly.
                    </p>
                </div>

                <div className="mt-10 space-y-6">
                    <button
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-medium rounded-xl text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-75 disabled:cursor-not-allowed shadow-[0_4px_14px_0_rgba(0,0,0,0.05)] dark:shadow-[0_4px_14px_0_rgba(0,0,0,0.4)] ring-1 ring-gray-200 dark:ring-gray-700 hover:ring-gray-300 dark:hover:ring-gray-600"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                        )}
                        <span className={loading ? "ml-2" : ""}>
                            {loading ? 'Signing in...' : 'Continue with Google'}
                        </span>
                    </button>
                    
                    <p className="text-center text-xs font-medium text-gray-400 dark:text-gray-500">
                        Securely sync your bookmarks anywhere
                    </p>
                </div>
            </div>
        </div>
    )
}
