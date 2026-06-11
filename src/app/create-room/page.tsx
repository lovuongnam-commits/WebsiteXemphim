'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Link2, Lock, Sparkles } from 'lucide-react';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import PageHeader from '@/components/ui/page-header';
import { supabase } from '@/lib/supabaseClient';
import { extractYouTubeId, sanitizeText } from '@/lib/utils';

interface CreateRoomFormValues {
  name: string;
  url: string;
  isPrivate: boolean;
  password: string;
}

async function hashPassword(password: string) {
  const encoded = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default function CreateRoomPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm<CreateRoomFormValues>({
    defaultValues: {
      isPrivate: false,
      password: ''
    }
  });

  const onSubmit = async (values: CreateRoomFormValues) => {
    setLoading(true);
    setErrorMessage(null);

    const youtubeId = extractYouTubeId(values.url);
    if (!youtubeId) {
      setErrorMessage('Please provide a valid YouTube video URL.');
      setLoading(false);
      return;
    }

    const passwordHash = values.password.trim() ? await hashPassword(values.password) : null;
    const roomCode = `${Math.random().toString(36).slice(2, 5)}${Date.now().toString(36)}`;
    const { data: authData } = await supabase.auth.getSession();
    const userId = authData?.session?.user?.id;

    if (!userId) {
      setErrorMessage('You must be signed in to create a room.');
      setLoading(false);
      return;
    }

    const { data: room, error } = await supabase.from('rooms').insert({
      code: roomCode,
      name: sanitizeText(values.name),
      host_id: userId,
      is_private: values.isPrivate,
      password_hash: passwordHash,
      is_locked: false,
      is_chat_muted: false
    }).select('id').single();

    if (error || !room) {
      setErrorMessage(error?.message ?? 'Unable to create room.');
      setLoading(false);
      return;
    }

    const { error: joinError } = await supabase.rpc('join_room', { p_room_id: room.id });
    if (joinError) {
      setErrorMessage(joinError.message);
      setLoading(false);
      return;
    }

    await supabase.from('room_state').insert({
      room_id: room.id,
      youtube_id: youtubeId,
      is_playing: false,
      current_time: 0,
      playback_rate: 1
    });

    setLoading(false);
    router.push(`/room/${roomCode}`);
  };

  return (
    <section className="page-shell max-w-3xl animate-fade-up">
      <PageHeader
        eyebrow="Create a room"
        title="Launch your watch session"
        description="Choose a video, set privacy, and invite friends with a single link."
      />

      <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <label className="input-label">Room name</label>
          <Input placeholder="Weekend movie night" required {...register('name')} />
        </div>
        <div className="space-y-2">
          <label className="input-label flex items-center gap-2">
            <Link2 className="h-4 w-4 text-primary" />
            YouTube URL
          </label>
          <Input placeholder="https://youtube.com/watch?v=VIDEO_ID" required {...register('url')} />
        </div>

        <div className="grid gap-4 rounded-2xl border border-white/5 bg-white/[0.02] p-5 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-4 transition hover:border-white/10">
            <input className="h-4 w-4 accent-primary" type="checkbox" {...register('isPrivate')} />
            <div>
              <span className="flex items-center gap-2 text-sm font-medium text-white">
                <Lock className="h-4 w-4 text-slate-400" />
                Private room
              </span>
              <p className="mt-1 text-xs text-slate-500">Hide from public listings</p>
            </div>
          </label>
          <div className="space-y-2">
            <label className="input-label">Password (optional)</label>
            <Input type="password" placeholder="Leave empty for open join" {...register('password')} />
          </div>
        </div>

        {errorMessage ? (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">{errorMessage}</p>
        ) : null}

        <Button type="submit" disabled={loading} size="lg" className="w-full sm:w-auto">
          <Sparkles className="h-4 w-4" />
          {loading ? 'Creating room…' : 'Create room'}
        </Button>
      </form>
    </section>
  );
}
