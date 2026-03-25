import { createClient } from '@/lib/supabaseServer'
import { redirect } from 'next/navigation'
import DashboardClient from '@/components/DashboardClient'
import UserProfile from '@/components/UserProfile'

export default async function DashboardPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Initial fetch of bookmarks
    const { data: initialBookmarks, error } = await supabase
        .from('bookmarks')
        .select('*')
        .order('created_at', { ascending: false })

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4 sm:p-8 font-sans">
            <div className="max-w-4xl mx-auto space-y-8">
                <header className="flex items-start justify-between gap-4 sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Bookmarks</h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 sm:mt-0 sm:text-base">Save and organize your favorite links.</p>
                    </div>
                    <div className="flex shrink-0 items-center pt-1 sm:pt-0">
                        <UserProfile user={user} />
                    </div>
                </header>

                <main>
                    <DashboardClient user={user} initialBookmarks={initialBookmarks || []} />
                </main>
            </div>
        </div>
    )
}
