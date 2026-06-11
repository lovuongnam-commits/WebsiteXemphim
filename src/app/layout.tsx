import '@/app/globals.css';
import SupabaseProvider from '@/components/supabase-provider';
import SiteNav from '@/components/site-nav';
import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap'
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'MovieParty',
  description: 'Watch YouTube videos together in real time with friends.',
  metadataBase: new URL('https://movieparty.example.com'),
  icons: {
    icon: '/favicon.ico'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-brand-950 font-sans text-slate-100 antialiased selection:bg-primary/60 selection:text-white">
        <div className="relative isolate min-h-screen overflow-hidden">
          <div className="pointer-events-none absolute inset-0 mesh-bg" />
          <div className="pointer-events-none absolute inset-0 grid-pattern opacity-60" />
          <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-primary/10 blur-[100px] animate-pulse-soft" />
          <div className="pointer-events-none absolute -right-24 bottom-32 h-96 w-96 rounded-full bg-accent/10 blur-[120px] animate-pulse-soft" />
          <SupabaseProvider>
            <div className="relative z-10 flex min-h-screen flex-col px-4 sm:px-6 lg:px-8">
              <SiteNav />
              <main className="mx-auto w-full max-w-7xl flex-1 pb-16 pt-6">{children}</main>
            </div>
          </SupabaseProvider>
        </div>
      </body>
    </html>
  );
}
