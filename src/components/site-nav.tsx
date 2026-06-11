'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Film, LogIn, Menu, X } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/create-room', label: 'Create Room' },
  { href: '/profile', label: 'Profile' }
];

export default function SiteNav() {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    void supabase.auth.getSession().then((result) => {
      setSignedIn(Boolean(result.data.session));
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-4 z-50">
      <div className="glass-card flex items-center justify-between gap-4 rounded-2xl px-4 py-3 sm:px-6">
        <Link href="/" className="group inline-flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-600 text-white shadow-glow-sm transition group-hover:scale-105">
            <Film className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white">MovieParty</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn('nav-pill', pathname === item.href && 'nav-pill-active')}
            >
              {item.label}
            </Link>
          ))}
          {signedIn ? (
            <Link
              href="/profile"
              className="ml-2 inline-flex items-center rounded-xl bg-gradient-to-r from-primary to-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-glow-sm transition hover:brightness-110"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="ml-2 inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:border-primary/40 hover:bg-primary/5"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          )}
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <nav className="glass-card mt-2 flex flex-col gap-1 rounded-2xl p-3 md:hidden">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn('nav-pill', pathname === item.href && 'nav-pill-active')}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={signedIn ? '/profile' : '/login'}
            className="mt-1 rounded-xl bg-primary/10 px-4 py-3 text-center text-sm font-semibold text-primary"
          >
            {signedIn ? 'Dashboard' : 'Login'}
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
