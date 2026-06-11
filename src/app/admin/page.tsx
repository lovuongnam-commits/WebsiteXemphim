'use client';

import { useEffect, useState } from 'react';
import { Activity, MessageSquare, RefreshCw, Users, Video } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import Button from '@/components/ui/button';
import PageHeader from '@/components/ui/page-header';

export default function AdminPage() {
  const [totals, setTotals] = useState({ users: 0, rooms: 0, messages: 0, activeRooms: 0 });
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    const usersCount = await supabase.from('profiles').select('id', { count: 'exact' });
    const roomsCount = await supabase.from('rooms').select('id', { count: 'exact' });
    const messagesCount = await supabase.from('messages').select('id', { count: 'exact' });
    const activeRoomsCount = await supabase.from('room_state').select('room_id', { count: 'exact' });

    setTotals({
      users: usersCount.count ?? 0,
      rooms: roomsCount.count ?? 0,
      messages: messagesCount.count ?? 0,
      activeRooms: activeRoomsCount.count ?? 0
    });
    setLoading(false);
  };

  useEffect(() => {
    void loadStats();
  }, []);

  const stats = [
    { title: 'Total users', value: totals.users, icon: Users },
    { title: 'Total rooms', value: totals.rooms, icon: Video },
    { title: 'Total messages', value: totals.messages, icon: MessageSquare },
    { title: 'Active rooms', value: totals.activeRooms, icon: Activity }
  ];

  return (
    <section className="page-shell max-w-5xl animate-fade-up">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          eyebrow="Admin panel"
          title="Platform overview"
          description="Monitor users, rooms, realtime activity, and manage reports."
        />
        <Button variant="outline" onClick={() => void loadStats()} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.title} className="stat-card">
            <div className="flex items-center gap-2 text-slate-400">
              <stat.icon className="h-4 w-4 text-primary" />
              <p className="text-sm">{stat.title}</p>
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-white">
              {loading ? '—' : stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-white/5 bg-white/[0.02] p-6">
        <h2 className="font-display text-lg font-semibold text-white">Reports</h2>
        <p className="mt-2 text-sm text-slate-400">
          Manage user and room reports from the Supabase dashboard or your own admin UI.
        </p>
      </div>
    </section>
  );
}
