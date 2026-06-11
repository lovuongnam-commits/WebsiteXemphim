import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('sb-access-token')?.value ?? '';
  const { data } = await supabase.auth.getUser(token);
  const user = data.user;
  const protectedRoutes = ['/profile', '/create-room', '/admin', '/room'];

  if (protectedRoutes.some((route) => req.nextUrl.pathname.startsWith(route))) {
    if (!user) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', req.nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/profile', '/create-room', '/admin', '/room/:path*']
};
