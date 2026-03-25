'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { Bookmark as BookmarkIcon, Loader2 } from 'lucide-react'
import type { Bookmark } from './DashboardClient'

import { type User } from '@supabase/supabase-js'

export default function AddBookmark({
    user,
    addOptimistic
}: {
    user: User
    addOptimistic: (b: Bookmark) => void
}) {
    const [url, setUrl] = useState('')
    const [title, setTitle] = useState('')
    const [loading, setLoading] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')
    const [successMsg, setSuccessMsg] = useState('')

    const supabase = createClient()

    // Validate URL format with strict hostname checking
    const isValidUrl = (string: string) => {
        try {
            const parsedUrl = new URL(string)
            // A valid hostname must contain at least one dot unless it's localhost
            return parsedUrl.hostname === 'localhost' || parsedUrl.hostname.includes('.')
        } catch {
            return false
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErrorMsg('')
        setSuccessMsg('')

        if (!title.trim() || !url.trim()) {
            setErrorMsg('Title and URL are required')
            return
        }

        // if url doesn't start with http, assume https
        let finalUrl = url.trim()
        if (!/^https?:\/\//i.test(finalUrl)) {
            finalUrl = 'https://' + finalUrl
        }

        if (!isValidUrl(finalUrl)) {
            setErrorMsg('Please enter a valid URL')
            return
        }

        setLoading(true)

        // Using crypto.randomUUID for an optimistic ID before db insert returns
        const tempId = crypto.randomUUID()
        const newBookmark: Bookmark = {
            id: tempId,
            user_id: user.id,
            title: title.trim(),
            url: finalUrl,
            created_at: new Date().toISOString()
        }

        // Optimistically add to UI first
        addOptimistic(newBookmark)

        // Clear form
        setTitle('')
        setUrl('')

        // Actual DB insert
        const { error } = await supabase.from('bookmarks').insert({
            id: tempId,
            user_id: user.id,
            title: newBookmark.title,
            url: newBookmark.url
        })

        if (error) {
            console.error(error)
            setErrorMsg('Failed to save bookmark. Please try again.')
        } else {
            setSuccessMsg('Bookmark added successfully!')
            // Clear toast after 3s
            setTimeout(() => setSuccessMsg(''), 3000)
        }

        setLoading(false)
    }

    return (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                <BookmarkIcon className="w-5 h-5 text-blue-500" />
                Add New Bookmark
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Title
                        </label>
                        <input
                            type="text"
                            name="title"
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                            placeholder="E.g., Recipe Blog"
                        />
                    </div>
                    <div>
                        <label htmlFor="url" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            URL
                        </label>
                        <input
                            type="text"
                            name="url"
                            id="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                            placeholder="https://example.com"
                        />
                    </div>
                </div>

                {errorMsg && <p className="text-sm text-red-600 dark:text-red-400">{errorMsg}</p>}
                {successMsg && <p className="text-sm text-green-600 dark:text-green-400">{successMsg}</p>}

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed transition"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                Saving...
                            </>
                        ) : (
                            'Add Bookmark'
                        )}
                    </button>
                </div>
            </form>
        </div>
    )
}
