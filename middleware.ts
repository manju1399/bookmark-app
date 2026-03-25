import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from './lib/supabaseMiddleware'

export async function middleware(request: NextRequest) {
    // We need to pass the request to the Next.js Supabase middleware helper
    return await updateSession(request)
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - auth/callback (auth callback route)
         * Feel free to modify this pattern to include more paths.
         */
        '/((?!_next/static|_next/image|favicon.ico|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
