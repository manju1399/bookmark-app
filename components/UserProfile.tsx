'use client'

import { useState, useRef, useEffect } from 'react'
import { User, LogOut, Sun, Moon, Laptop } from 'lucide-react'
import { createClient } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'

type Theme = 'light' | 'dark' | 'system'

export default function UserProfile({ user }: { user: any }) {
    const [isOpen, setIsOpen] = useState(false)
    const [theme, setTheme] = useState<Theme>('system')
    const dropdownRef = useRef<HTMLDivElement>(null)
    const router = useRouter()
    const supabase = createClient()

    // Supabase user.user_metadata contains Google OAuth details
    const name = user?.user_metadata?.full_name || 'User'
    const email = user?.email
    const avatar = user?.user_metadata?.avatar_url || user?.user_metadata?.picture

    useEffect(() => {
        // Initialize theme state and observe matchMedia for system updates
        const storedTheme = localStorage.getItem('theme') as Theme | null
        if (storedTheme) {
            setTheme(storedTheme)
            applyTheme(storedTheme)
        } else {
            applyTheme('system')
        }

        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const applyTheme = (t: Theme) => {
        const root = document.documentElement
        root.classList.remove('light', 'dark')

        if (t === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
            root.classList.add(systemTheme)
        } else {
            root.classList.add(t)
        }
    }

    const handleThemeChange = (newTheme: Theme) => {
        setTheme(newTheme)
        localStorage.setItem('theme', newTheme)
        applyTheme(newTheme)
    }

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800/40 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-hidden hover:scale-105 active:scale-95 duration-200"
                aria-label="User profile"
            >
                {avatar ? (
                    <img 
                        src={avatar} 
                        alt={name} 
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 object-cover" 
                    />
                ) : (
                    <User className="w-5 h-5" />
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] max-w-[280px] sm:w-72 sm:max-w-none bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200 origin-top-right">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                            {name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1">
                            {email}
                        </p>
                    </div>
                    
                    <div className="p-2 border-b border-gray-100 dark:border-gray-700">
                        <div className="px-3 py-2">
                            <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Theme Preference</p>
                            <div className="flex bg-gray-100 dark:bg-gray-900/50 rounded-lg p-1 gap-1">
                                <button
                                    onClick={() => handleThemeChange('light')}
                                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${theme === 'light' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                                >
                                    <Sun className="w-3.5 h-3.5" />
                                    Light
                                </button>
                                <button
                                    onClick={() => handleThemeChange('dark')}
                                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${theme === 'dark' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                                >
                                    <Moon className="w-3.5 h-3.5" />
                                    Dark
                                </button>
                                <button
                                    onClick={() => handleThemeChange('system')}
                                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${theme === 'system' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                                >
                                    <Laptop className="w-3.5 h-3.5" />
                                    Sys
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="p-2">
                        <button
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors outline-none focus:ring-2 focus:ring-red-500"
                        >
                            <LogOut className="w-4 h-4" />
                            Sign out
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
