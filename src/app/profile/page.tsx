'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, DoorOpen, LogOut, Plus, User } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import Button from '@/components/ui/button';

interface ProfileData {
  id: string;
  username: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [roomsCreated, setRoomsCreated] = useState(0);
  const [roomsJoined, setRoomsJoined] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setErrorMessage(null);

      const { data: authData, error: authError } = await supabase.auth.getSession();
      if (authError) {
        setErrorMessage(authError.message);
        setLoading(false);
        return;
      }

      const user = authData?.session?.user;
      const userId = user?.id;
      if (!userId) {
        setErrorMessage('User is not signed in.');
        setLoading(false);
        return;
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      let finalProfile = profileData;

      if (!finalProfile && !profileError) {
        const username = (user.user_metadata as { username?: string } | null)?.username || user.email?.split('@')[0] || 'MovieParty';
        const { data: insertedProfile, error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            username,
            email: user.email ?? ''
          })
          .select()
          .single();

        if (insertError) {
          const { data: existingProfile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle();

          if (!existingProfile) {
            setErrorMessage(insertError.message);
            setLoading(false);
            return;
          }

          finalProfile = existingProfile;
        } else {
          finalProfile = insertedProfile;
        }
      }

      if (profileError) {
        setErrorMessage(profileError.message);
        setLoading(false);
        return;
      }

      if (!finalProfile) {
        setErrorMessage('Profile not found.');
        setLoading(false);
        return;
      }

      const { count: createdCount } = await supabase
        .from('rooms')
        .select('id', { count: 'exact', head: true })
        .eq('host_id', userId);
      const { count: joinedCount } = await supabase
        .from('room_members')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId);

      setProfile(finalProfile);
      setRoomsCreated(createdCount ?? 0);
      setRoomsJoined(joinedCount ?? 0);
      setLoading(false);
    };

    void loadProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-primary" />
      </div>
    );
  }

  if (errorMessage) {
    return (
      <section className="page-shell max-w-xl text-center">
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-red-300">{errorMessage}</p>
        <Link href="/login" className="mt-6 inline-block text-sm text-primary hover:text-red-300">
          Go to login
        </Link>
      </section>
    );
  }

  if (!profile) {
    return <p className="text-center text-slate-400">Profile data not available.</p>;
  }

  const stats = [
    { label: 'Rooms created', value: roomsCreated, icon: Plus },
    { label: 'Rooms joined', value: roomsJoined, icon: DoorOpen },
    { label: 'Member since', value: new Date(profile.created_at).getFullYear(), icon: Calendar }
  ];

  return (
    <section className="page-shell max-w-4xl animate-fade-up">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-600 text-3xl font-bold text-white shadow-glow-sm">
            {profile.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="eyebrow">
              <User className="h-3 w-3" />
              Account
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-white">{profile.username}</h1>
            <p className="mt-1 text-sm text-slate-400">{profile.email}</p>
            <p className="mt-1 text-xs text-slate-500">
              Joined {new Date(profile.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
          <Link href="/create-room">
            <Button className="w-full">
              <Plus className="h-4 w-4" />
              Create new room
            </Button>
          </Link>
          <Button variant="outline" onClick={handleLogout} className="w-full">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className="flex items-center gap-2 text-slate-400">
              <stat.icon className="h-4 w-4 text-primary" />
              <p className="text-sm">{stat.label}</p>
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
