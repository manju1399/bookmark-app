'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import AddBookmark from './AddBookmark'
import BookmarkList from './BookmarkList'
import { Search } from 'lucide-react'

export type Bookmark = {
    id: string
    user_id: string
    title: string
    url: string
    created_at: string
}

import { type User } from '@supabase/supabase-js'

export default function DashboardClient({
    user,
    initialBookmarks,
}: {
    user: User
    initialBookmarks: Bookmark[]
}) {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks)
    const [searchQuery, setSearchQuery] = useState('')
    const supabase = createClient()

    useEffect(() => {
        // Subscribe to realtime changes in bookmarks table
        const channel = supabase
            .channel('realtime_bookmarks')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'bookmarks',
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        const newBookmark = payload.new as Bookmark
                        // Prevent duplicates if optimistic update already added it
                        setBookmarks((prev) => {
                            if (prev.find((b) => b.id === newBookmark.id)) return prev
                            return [newBookmark, ...prev]
                        })
                    } else if (payload.eventType === 'DELETE') {
                        const oldBookmark = payload.old as { id: string }
                        setBookmarks((prev) => prev.filter((b) => b.id !== oldBookmark.id))
                    }
                }
            )
            .subscribe()

        return () => {
            // Ensure proper cleanup on unmount
            supabase.removeChannel(channel)
        }
    }, [supabase])

    const addBookmarkOptimistic = (bookmark: Bookmark) => {
        setBookmarks((prev) => [bookmark, ...prev])
    }

    const deleteBookmarkOptimistic = (id: string) => {
        setBookmarks((prev) => prev.filter((b) => b.id !== id))
    }

    // Bonus: Search / Filter
    const filteredBookmarks = bookmarks.filter((b) => {
        const q = searchQuery.toLowerCase()
        return b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q)
    })

    return (
        <div className="space-y-6">
            <AddBookmark user={user} addOptimistic={addBookmarkOptimistic} />

            {bookmarks.length > 0 && (
                <div className="relative pt-4">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-4">
                        <Search className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search bookmarks by title or URL..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md leading-5 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors shadow-sm"
                    />
                </div>
            )}

            <BookmarkList
                bookmarks={filteredBookmarks}
                searchQuery={searchQuery}
                deleteOptimistic={deleteBookmarkOptimistic}
            />
        </div>
    )
}
