import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Set di request dulu
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          // Buat response baru dengan cookies terupdate
          supabaseResponse = NextResponse.next({ request });
          // Set di response
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // PENTING: panggil getUser() agar session di-refresh ke cookie
  const { data: { user } } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Skip middleware untuk route static dan api
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/test')
  ) {
    return supabaseResponse;
  }

  const protectedRoutes = ['/admin', '/guru', '/siswa', '/orangtua'];
  const isProtected = protectedRoutes.some(r => pathname.startsWith(r));

  // Belum login → redirect ke /login
  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Sudah login + akses /login → redirect ke dashboard
  if (user && pathname === '/login') {
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    const roleRedirects: Record<string, string> = {
      superadmin: '/admin',
      admin: '/admin',
      guru: '/guru',
      siswa: '/siswa',
      orangtua: '/orangtua',
    };

    const redirectTo = roleRedirects[profile?.role ?? 'siswa'] ?? '/siswa';
    const url = request.nextUrl.clone();
    url.pathname = redirectTo;
    const redirectResponse = NextResponse.redirect(url);
    // Copy cookies ke redirect response
    supabaseResponse.cookies.getAll().forEach(cookie => {
      redirectResponse.cookies.set(cookie.name, cookie.value);
    });
    return redirectResponse;
  }

  return supabaseResponse;
}
