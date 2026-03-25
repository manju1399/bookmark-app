'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'
import { Trash2, ExternalLink, AlertTriangle, Copy, Check } from 'lucide-react'
import type { Bookmark } from './DashboardClient'

export default function BookmarkList({
    bookmarks,
    searchQuery,
    deleteOptimistic
}: {
    bookmarks: Bookmark[]
    searchQuery: string
    deleteOptimistic: (id: string) => void
}) {
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)
    const supabase = createClient()

    const handleCopy = (url: string, id: string) => {
        navigator.clipboard.writeText(url)
        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 2000)
    }

    const handleDelete = async (id: string) => {
        setConfirmDeleteId(null)
        setDeletingId(id)
        deleteOptimistic(id)

        const { error } = await supabase.from('bookmarks').delete().eq('id', id)
        if (error) {
            console.error(error)
            setErrorMsg('Failed to delete bookmark.')
            setTimeout(() => setErrorMsg(null), 3000)
        }
        setDeletingId(null)
    }

    // Highlight search query text
    const highlightText = (text: string, highlight: string) => {
        if (!highlight.trim()) return text

        const parts = text.split(new RegExp(`(${highlight})`, 'gi'))
        return parts.map((part, i) =>
            part.toLowerCase() === highlight.toLowerCase()
                ? <span key={i} className="bg-yellow-200 dark:bg-yellow-700/50 text-gray-900 dark:text-gray-100 rounded px-0.5">{part}</span>
                : part
        )
    }

    const renderContent = () => {
        if (bookmarks.length === 0) {
            return (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                        {searchQuery ? 'No matching bookmarks found' : 'No bookmarks yet'}
                    </h3>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">
                        {searchQuery ? 'Try adjusting your search terms.' : 'Add your first bookmark above to get started.'}
                    </p>
                </div>
            )
        }

        return (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-4">
                {bookmarks.map((bookmark) => (
                    <li
                        key={bookmark.id}
                        className="col-span-1 bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow group relative"
                    >
                        <div className="p-5">
                            <div className="flex justify-between items-start gap-3">
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate" title={bookmark.title}>
                                        {highlightText(bookmark.title, searchQuery)}
                                    </h3>
                                    <a
                                        href={bookmark.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-1 flex items-center text-sm text-blue-600 dark:text-blue-400 hover:underline truncate group-hover:text-blue-500 transition-colors"
                                        title={bookmark.url}
                                    >
                                        <span className="truncate">{highlightText(bookmark.url, searchQuery)}</span>
                                        <ExternalLink className="w-3 h-3 ml-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </a>
                                </div>
                                <div className="flex flex-shrink-0 items-center justify-center gap-1 transition-opacity duration-200">
                                    <button
                                        onClick={() => handleCopy(bookmark.url, bookmark.id)}
                                        className="text-gray-400 hover:text-blue-500 transition-colors p-1.5 rounded-md bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                                        aria-label="Copy URL"
                                        title="Copy URL"
                                    >
                                        {copiedId === bookmark.id ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                    <button
                                        onClick={() => setConfirmDeleteId(bookmark.id)}
                                        disabled={deletingId === bookmark.id}
                                        className="text-gray-400 hover:text-red-500 transition-colors p-1.5 rounded-md bg-gray-50 dark:bg-gray-700/50 hover:bg-red-50 dark:hover:bg-red-900/30"
                                        aria-label="Delete bookmark"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="px-5 py-3 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                Added {new Date(bookmark.created_at).toLocaleDateString(undefined, {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                })}
                            </span>
                            <div className="w-2 h-2 rounded-full bg-green-400 group-hover:animate-pulse" title="Synced" />
                        </div>
                    </li>
                ))}
            </ul>
        )
    }

    return (
        <>
            {renderContent()}

            {/* Custom Delete Confirmation Modal */}
            {confirmDeleteId && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Delete Bookmark</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        Are you sure you want to delete this bookmark? This action cannot be undone.
                                    </p>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg transition-colors focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 outline-none"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleDelete(confirmDeleteId)}
                                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 outline-none"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Error Toast */}
            {errorMsg && (
                <div className="fixed bottom-4 right-4 z-[100] bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-bottom-5">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm font-medium">{errorMsg}</span>
                </div>
            )}
        </>
    )
}
