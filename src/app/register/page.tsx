'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import PageHeader from '@/components/ui/page-header';

interface RegisterFormValues {
  email: string;
  password: string;
  username: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm<RegisterFormValues>();

  const onSubmit = async (values: RegisterFormValues) => {
    setLoading(true);
    setErrorMessage(null);

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          username: values.username
        }
      }
    });

    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
      return;
    }

    setLoading(false);

    if (data.session) {
      router.push('/profile');
      return;
    }

    router.push('/login?message=Check your email to confirm your account, then sign in.');
  };

  return (
    <section className="page-shell max-w-xl animate-fade-up">
      <PageHeader
        eyebrow="Get started"
        title="Create your account"
        description="Register to create rooms, manage sessions, and sync playback with friends."
      />

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <label className="input-label">Username</label>
          <Input placeholder="MovieFan" autoComplete="username" required {...register('username')} />
        </div>
        <div className="space-y-2">
          <label className="input-label">Email</label>
          <Input type="email" placeholder="you@example.com" autoComplete="email" required {...register('email')} />
        </div>
        <div className="space-y-2">
          <label className="input-label">Password</label>
          <Input type="password" placeholder="••••••••" autoComplete="new-password" required {...register('password')} />
        </div>
        {errorMessage ? (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">{errorMessage}</p>
        ) : null}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-primary transition hover:text-red-300">
          Sign in
        </Link>
      </p>
    </section>
  );
}
