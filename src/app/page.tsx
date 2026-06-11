'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  Lock,
  MessageCircle,
  Play,
  Radio,
  Shield,
  Sparkles,
  Users,
  Zap
} from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';

const features = [
  {
    title: 'Realtime sync',
    description: 'Play, pause, seek, and switch videos in perfect lockstep.',
    icon: Zap,
    accent: 'from-amber-500/20 to-orange-500/5'
  },
  {
    title: 'Open or protected',
    description: 'Optional passwords — join with or without one.',
    icon: Lock,
    accent: 'from-violet-500/20 to-purple-500/5'
  },
  {
    title: 'Live chat',
    description: 'Talk with friends while you watch together.',
    icon: MessageCircle,
    accent: 'from-emerald-500/20 to-teal-500/5'
  },
  {
    title: 'Host controls',
    description: 'Lock rooms, mute chat, and manage playback.',
    icon: Shield,
    accent: 'from-sky-500/20 to-blue-500/5'
  }
];

export default function HomePage() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState('');

  const handleJoin = () => {
    const code = roomCode.trim().replace(/^\/room\//, '');
    if (code) {
      router.push(`/room/${code}`);
    }
  };

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 p-8 sm:p-12 lg:p-16">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="relative grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-8 animate-fade-up">
            <span className="eyebrow">
              <Radio className="h-3.5 w-3.5" />
              Live watch parties
            </span>
            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              <span className="gradient-text">Watch YouTube</span>
              <br />
              <span className="gradient-text-accent">together, in sync.</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-slate-400">
              Create a room, paste a video, invite friends. Chat, react, and control playback together with realtime sync.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/create-room">
                <Button size="lg" className="w-full sm:w-auto">
                  <Sparkles className="h-4 w-4" />
                  Start a room
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Create free account
                </Button>
              </Link>
            </div>
          </div>

          <div className="glass-card glow-ring animate-fade-up-delay-1 rounded-[1.5rem] p-6 sm:p-8">
            <p className="text-sm font-medium text-slate-300">Join a room</p>
            <p className="mt-1 text-xs text-slate-500">Paste a room code or link</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Input
                placeholder="e.g. abc123xyz"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
              />
              <Button onClick={handleJoin} className="shrink-0">
                <Play className="h-4 w-4" />
                Join
              </Button>
            </div>
            <div className="mt-6 space-y-3 border-t border-white/10 pt-6">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Demo accounts</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { name: 'hoang nam', email: 'hoang.nam@example.com' },
                  { name: 'thu thúy', email: 'thu.thuy@example.com' }
                ].map((demo) => (
                  <div key={demo.email} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <p className="text-sm font-medium text-white">{demo.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{demo.email}</p>
                    <p className="text-xs text-slate-500">MovieParty123!</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {features.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="glass-card-hover group rounded-2xl p-6"
          >
            <div
              className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-primary transition group-hover:scale-110`}
            >
              <item.icon className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-semibold text-white">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
          </motion.div>
        ))}
      </motion.section>

      <section className="glass-card rounded-[2rem] p-8 sm:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-sm text-slate-400">
              <Users className="h-4 w-4 text-primary" />
              Built for groups
            </div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Launch a watch party in under a minute
            </h2>
            <p className="max-w-lg text-slate-400">
              Paste a YouTube URL, share the link, and everyone stays synced — no extensions required.
            </p>
          </div>
          <Link href="/create-room">
            <Button size="lg" variant="secondary">
              Create your first room
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
