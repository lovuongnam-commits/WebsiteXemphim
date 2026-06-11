'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import PageHeader from '@/components/ui/page-header';

interface LoginFormValues {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm<LoginFormValues>();

  useEffect(() => {
    const message = new URLSearchParams(window.location.search).get('message');
    if (message) {
      setInfoMessage(message);
    }
  }, []);

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    setErrorMessage(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password
    });

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    router.push('/profile');
  };

  const handleGoogle = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setErrorMessage(null);
    setLoading(true);
    const email = window.prompt('Enter your recovery email');
    if (!email) {
      setLoading(false);
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`
    });
    setLoading(false);
    if (error) {
      setErrorMessage(error.message);
    } else {
      setInfoMessage('Recovery email sent. Check your inbox.');
    }
  };

  return (
    <section className="page-shell max-w-xl animate-fade-up">
      <PageHeader
        eyebrow="Sign in"
        title="Welcome back"
        description="Join a live room, control playback, and chat with your friends."
      />

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <label className="input-label">Email</label>
          <Input type="email" placeholder="you@example.com" autoComplete="email" required {...register('email')} />
        </div>
        <div className="space-y-2">
          <label className="input-label">Password</label>
          <Input type="password" placeholder="••••••••" autoComplete="current-password" required {...register('password')} />
        </div>
        {infoMessage ? (
          <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{infoMessage}</p>
        ) : null}
        {errorMessage ? (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">{errorMessage}</p>
        ) : null}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button type="submit" disabled={loading} className="w-full sm:w-auto">
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
          <button type="button" onClick={handleReset} className="text-sm text-slate-400 transition hover:text-white">
            Forgot password?
          </button>
        </div>
      </form>

      <div className="mt-8 space-y-6 border-t border-white/10 pt-8">
        <Button type="button" variant="outline" onClick={handleGoogle} className="w-full" disabled={loading}>
          Continue with Google
        </Button>

        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <p className="text-sm font-semibold text-white">Demo accounts</p>
          <p className="mt-1 text-xs text-slate-500">Sign in instantly with these credentials</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { name: 'hoang nam', email: 'hoang.nam@example.com' },
              { name: 'thu thúy', email: 'thu.thuy@example.com' }
            ].map((demo) => (
              <div key={demo.email} className="rounded-xl border border-white/5 bg-brand-900/50 p-3">
                <p className="font-medium text-white">{demo.name}</p>
                <p className="mt-1 text-xs text-slate-400">{demo.email}</p>
                <p className="text-xs text-slate-500">MovieParty123!</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-slate-400">
          New to MovieParty?{' '}
          <Link href="/register" className="font-medium text-primary transition hover:text-red-300">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
