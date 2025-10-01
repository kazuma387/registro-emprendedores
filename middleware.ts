import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  // Define public routes
  const publicRoutes = ['/auth/login', '/auth/register']

  // If user is not logged in and trying to access a protected route, redirect to login
  if (!user && !publicRoutes.includes(pathname) && pathname !== '/') {
    if (pathname.startsWith('/auth/')) return response; // Allow access to auth flow pages like error, success etc.
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  // If user is logged in
  if (user) {
    const role = user.user_metadata.role || 'user'
    const hasRegistered = user.user_metadata.has_registered === true

    // Rule 1: Non-admins cannot access /admin
    if (role !== 'admin' && pathname.startsWith('/admin')) {
      return NextResponse.redirect(new URL('/auth/unauthorized', request.url))
    }

    // Rule 2: Redirect logged-in users away from public pages
    if (publicRoutes.includes(pathname) || pathname === '/') {
      if (role === 'admin') {
        return NextResponse.redirect(new URL('/admin', request.url))
      } else {
        // For 'user' role, redirect based on registration status
        if (hasRegistered) {
          return NextResponse.redirect(new URL('/status', request.url))
        } else {
          return NextResponse.redirect(new URL('/registro', request.url))
        }
      }
    }

    // Rule 3: Prevent registered users from accessing the registration form again
    if (role === 'user' && hasRegistered && pathname.startsWith('/registro')) {
      return NextResponse.redirect(new URL('/status', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
