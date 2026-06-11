import Link from 'next/link';
import { ArrowLeft, Film } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="page-shell mx-auto mt-8 max-w-lg animate-fade-up text-center">
      <div className="mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Film className="h-8 w-8" />
      </div>
      <h1 className="font-display text-4xl font-bold text-white">404</h1>
      <p className="mt-4 text-slate-400">
        The room or page you requested does not exist. Head back home to continue watching.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-glow-sm transition hover:brightness-110"
      >
        <ArrowLeft className="h-4 w-4" />
        Go home
      </Link>
    </div>
  );
}
