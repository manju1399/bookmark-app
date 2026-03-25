# Smart Bookmark App

A fullstack production-ready "Smart Bookmark App" built using Next.js App Router, Supabase, and Tailwind CSS.

## Tech Stack
- **Next.js**: App Router, Server Components, Client Components
- **Supabase**: Auth (Google OAuth), PostgreSQL DB, Row Level Security (RLS), Real-Time Subscriptions
- **Tailwind CSS**: Styling, dark mode, responsive design

## Features
- **Authentication**: Secure Google OAuth login. Guest users are redirected to `/login`, and authenticated users are redirected to the dashboard.
- **Bookmarks Management**: Add, view, and delete bookmarks.
- **Bonus Feature**: Dynamic, real-time search/filtering highlighting matched terms in both Title and URL.
- **Real-Time Sync**: Additions or deletions by the user on any device instantly reflect via Supabase Realtime subscriptions.
- **Optimistic UI**: Deletes and Inserts are optimistically updated immediately on the client before the database confirms them.

## Installation and Local Development

1. **Clone & Install Dependencies**
```bash
git clone <repository>
cd bookmark-app
npm install
```

2. **Environment Variables**
Create `.env.local` in the root of your project using `.env.example`:
```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

3. **Supabase Setup**
Go to your Supabase project dashboard and apply the following to the SQL Editor:

```sql
-- Create the bookmarks table
CREATE TABLE bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  url text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Turn on Row Level Security
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- Create Policies

-- 1. Users can only select their own bookmarks
CREATE POLICY "Users can only SELECT their own bookmarks"
ON bookmarks FOR SELECT
USING ( auth.uid() = user_id );

-- 2. Users can insert bookmarks only for themselves
CREATE POLICY "Users can INSERT bookmarks only for themselves"
ON bookmarks FOR INSERT
WITH CHECK ( auth.uid() = user_id );

-- 3. Users can only delete their own bookmarks
CREATE POLICY "Users can DELETE only their own bookmarks"
ON bookmarks FOR DELETE
USING ( auth.uid() = user_id );

-- 4. Enable REPLICATION for the realtime channel on the table
alter publication supabase_realtime add table bookmarks;
```
*Make sure to enable Google authentication in the Supabase Dashboard under Auth Provider settings and configure the OAuth callback URL.*

4. **Run Development Server**
```bash
npm run dev
```

## Bonus Feature: Interactive Theme Selector & One-Click Copy
As an added **Bonus Feature**, I implemented **One-Click URL Copying** on each bookmark card and an **Interactive Theme Selector** within the profile dropdown.
- **Why I chose it (Theme Selector):** Often, users interact with text-heavy apps at varying times of day. Tailwind v4 relies purely on the OS system preference by default, which can be restrictive. Building an interactive System/Dark/Light override directly inside the Google Profile dropdown provides huge accessibility wins and makes the app meaningfully better to use in any lighting condition.
- **Why I chose it (Copy Button):** The core intent of a bookmarking app is retrieving URLs later. A native dedicated copy button with instant visual feedback (turning into a green checkmark) saves users from having to individually highlight and manually copy text, drastically improving the UX.

## Polished UI & Animations
The entire frontend has been upgraded to feature a highly polished interface:
- **Login screen**: Beautiful typing text effect on the main title perfectly integrated with glowing ambient background blobs and zoom-in entrance animations.
- **Empty States**: Well-designed empty visual cues with custom SVG icons rather than blank screens.
- **Responsive Layouts**: Intelligently structured so that avatar icons, dropdowns, and card views adapt from full desktop wide-view to compact mobile screens flawlessly.
- **Real-time Search Highlights**: Dynamically highlights matches in both the URL or title across the UI when typing without latency.

## Real-Time Implementation Explanation
Real-time syncing is handled using `@supabase/supabase-js`. 
In the `DashboardClient` component, `useEffect` establishes a `postgres_changes` subscription to listen for `INSERT` and `DELETE` events. 
- When an `INSERT` event occurs, the new bookmark is injected at the beginning of the list.
- When a `DELETE` event happens, the item is filtered out by comparing IDs.
A cleanup function in `useEffect` ensures the subscription is properly shut down when the component unmounts `supabase.removeChannel(channel)` to prevent memory leaks.

## Challenges & Solutions
1. **Double Entries from Optimistic Updates and Real-Time DB Sync**: An optimistic append shows instantly on the UI. The issue arises when the DB insert responds to the Real-Time listener and pushes the same duplicate dataset payload. 
   - *Solution*: Added a check in the realtime listener to look for the payload's `id` inside the current list state. If it already exists, the incoming payload is ignored.

2. **Supabase Auth with Next.js App Router (SSR)**: Standard client-side Supabase setup is not suitable for App Router, particularly for route protection. 
   - *Solution*: Leveraged `@supabase/ssr` to separate the client and server Supabase clients and handled the session cookie correctly in Next.js Middleware.

## Future Improvements
- Folder structure inside Supabase for organizing related bookmarks dynamically.
- Preview and generate a visual screenshot thumbnail via a serverless function upon inserting a new bookmark.
- Expand Search with custom regex mapping for more complex queries.
- Pagination / Infinite UI scrolling when bookmark counts exceed a high threshold.
