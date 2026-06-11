'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { extractYouTubeId, sanitizeText } from '@/lib/utils';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import Textarea from '@/components/ui/textarea';
import { Lock, Unlock, MessageCircle, Play, Pause, Star, ShieldCheck, Send, Trash2, RefreshCcw } from 'lucide-react';

interface RoomProps {
  roomCode: string;
}

interface RoomRecord {
  id: string;
  name: string;
  host_id: string;
  is_private: boolean;
  password_hash: string | null;
  is_locked: boolean;
  is_chat_muted: boolean;
}

interface RoomStateRecord {
  youtube_id: string;
  is_playing: boolean;
  current_time: number;
  playback_rate: number;
}

interface MemberRecord {
  id: string;
  user_id: string;
  is_host: boolean;
  is_muted: boolean;
  active: boolean;
  username: string;
  avatar_url: string | null;
}

interface MessageRecord {
  id: string;
  content: string;
  user_id: string;
  parent_id: string | null;
  created_at: string;
  username: string;
}

interface CommentRecord {
  id: string;
  content: string;
  user_id: string;
  parent_id: string | null;
  likes_count: number;
  created_at: string;
  username: string;
}

export default function RoomShell({ roomCode }: RoomProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [room, setRoom] = useState<RoomRecord | null>(null);
  const [roomState, setRoomState] = useState<RoomStateRecord | null>(null);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Record<string, { state: { username: string; isHost: boolean } }>>({});
  const [messageText, setMessageText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [passwordPrompt, setPasswordPrompt] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  type AuthUser = { id: string; email?: string | null };
  const [session, setSession] = useState<AuthUser | null>(null);
  const [username, setUsername] = useState('Viewer');

  const isHost = room && session?.id === room.host_id;

  const ensureMembership = async (roomId: string) => {
    return supabase.rpc('join_room', { p_room_id: roomId });
  };

  useEffect(() => {
    const loadSessionAndRoom = async () => {
      setLoading(true);
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;
      setSession(user ? { id: user.id, email: user.email } : null);

      if (!user) {
        setError('You need to sign in to join a room.');
        setLoading(false);
        return;
      }

      const profileResult = await supabase.from('profiles').select('username').eq('id', user.id).single();
      setUsername(profileResult.data?.username ?? user.email?.split('@')[0] ?? 'Viewer');

      const { data: roomData, error: roomError } = await supabase.from('rooms').select('*').eq('code', roomCode).single();
      if (roomError || !roomData) {
        setError('Room not found.');
        setLoading(false);
        return;
      }

      setRoom(roomData);

      const { data: existingMembership } = await supabase
        .from('room_members')
        .select('id')
        .eq('room_id', roomData.id)
        .eq('user_id', user.id)
        .maybeSingle();

      const isCurrentMember = Boolean(existingMembership);

      if (!isCurrentMember) {
        setLoading(false);
        return;
      }

      setHasJoined(true);

      const roomStateResult = await supabase.from('room_state').select('*').eq('room_id', roomData.id).single();
      setRoomState(roomStateResult.data ?? null);

      const memberResult = await supabase.from('room_members').select('*, profiles(username, avatar_url)').eq('room_id', roomData.id);
      setMembers(memberResult.data?.map((member: unknown) => {
        const row = member as {
          id: string;
          user_id: string;
          is_host: boolean;
          is_muted: boolean;
          active: boolean;
          profiles?: { username?: string; avatar_url?: string | null };
        };
        return {
          id: row.id,
          user_id: row.user_id,
          is_host: row.is_host,
          is_muted: row.is_muted,
          active: row.active,
          username: row.profiles?.username ?? row.user_id,
          avatar_url: row.profiles?.avatar_url ?? null
        };
      }) ?? []);

      const messageResult = await supabase.from('messages').select('id, content, user_id, parent_id, created_at, profiles(username)').eq('room_id', roomData.id).order('created_at', { ascending: true });
      setMessages(messageResult.data?.map((item: unknown) => {
        const row = item as {
          id: string;
          content: string;
          user_id: string;
          parent_id: string | null;
          created_at: string;
          profiles?: { username?: string };
        };
        return {
          id: row.id,
          content: row.content,
          user_id: row.user_id,
          parent_id: row.parent_id,
          created_at: row.created_at,
          username: row.profiles?.username ?? 'Anonymous'
        };
      }) ?? []);

      const commentResult = await supabase.from('comments').select('id, content, user_id, parent_id, likes_count, created_at, profiles(username)').eq('room_id', roomData.id).order('created_at', { ascending: true });
      setComments(commentResult.data?.map((item: unknown) => {
        const row = item as {
          id: string;
          content: string;
          user_id: string;
          parent_id: string | null;
          likes_count: number;
          created_at: string;
          profiles?: { username?: string };
        };
        return {
          id: row.id,
          content: row.content,
          user_id: row.user_id,
          parent_id: row.parent_id,
          likes_count: row.likes_count,
          created_at: row.created_at,
          username: row.profiles?.username ?? 'Anonymous'
        };
      }) ?? []);

      setLoading(false);
    };

    void loadSessionAndRoom();
  }, [roomCode]);

  useEffect(() => {
    if (!room?.id || !session?.id) return;
    if (!hasJoined) return;

    const presenceChannel = supabase.channel(`presence:${room.id}`, {
      config: { presence: { key: session.id } }
    });

    presenceChannel.on('presence', { event: 'sync' }, () => {
      const state = presenceChannel.presenceState();
      setOnlineUsers(state as unknown as Record<string, { state: { username: string; isHost: boolean } }>);
    });

    presenceChannel.track({ username, isHost });
    presenceChannel.subscribe();

    const stateChannel = supabase.channel(`room-state-${room.id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'room_state', filter: `room_id=eq.${room.id}` }, (payload) => {
        setRoomState(payload.new as RoomStateRecord);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${room.id}` }, (payload) => {
        setMessages((current) => [...current, payload.new as MessageRecord]);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comments', filter: `room_id=eq.${room.id}` }, (payload) => {
        setComments((current) => [...current, payload.new as CommentRecord]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${room.id}` }, (payload) => {
        setRoom(payload.new as RoomRecord);
      });

    stateChannel.subscribe();

    return () => {
      supabase.removeChannel(stateChannel);
      supabase.removeChannel(presenceChannel);
    };
  }, [room?.id, room?.is_private, session?.id, hasJoined, username, isHost]);

  const hashPassword = async (password: string) => {
    const encoded = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  const joinRoom = async () => {
    if (!room) return;

    if (room.password_hash && passwordPrompt.trim()) {
      const hash = await hashPassword(passwordPrompt);
      if (hash !== room.password_hash) {
        setJoinError('Incorrect password.');
        return;
      }
    }

    if (!session?.id) {
      setJoinError('You need to sign in to join a room.');
      return;
    }

    setJoinError(null);
    const { error: membershipError } = await ensureMembership(room.id);
    if (membershipError) {
      setJoinError(membershipError.message);
      return;
    }

    const [roomStateResult, memberResult, messageResult, commentResult] = await Promise.all([
      supabase.from('room_state').select('*').eq('room_id', room.id).single(),
      supabase.from('room_members').select('*, profiles(username, avatar_url)').eq('room_id', room.id),
      supabase.from('messages').select('id, content, user_id, parent_id, created_at, profiles(username)').eq('room_id', room.id).order('created_at', { ascending: true }),
      supabase.from('comments').select('id, content, user_id, parent_id, likes_count, created_at, profiles(username)').eq('room_id', room.id).order('created_at', { ascending: true })
    ]);

    setRoomState(roomStateResult.data ?? null);
    setMembers(memberResult.data?.map((member: unknown) => {
      const row = member as {
        id: string;
        user_id: string;
        is_host: boolean;
        is_muted: boolean;
        active: boolean;
        profiles?: { username?: string; avatar_url?: string | null };
      };
      return {
        id: row.id,
        user_id: row.user_id,
        is_host: row.is_host,
        is_muted: row.is_muted,
        active: row.active,
        username: row.profiles?.username ?? row.user_id,
        avatar_url: row.profiles?.avatar_url ?? null
      };
    }) ?? []);
    setMessages(messageResult.data?.map((item: unknown) => {
      const row = item as {
        id: string;
        content: string;
        user_id: string;
        parent_id: string | null;
        created_at: string;
        profiles?: { username?: string };
      };
      return {
        id: row.id,
        content: row.content,
        user_id: row.user_id,
        parent_id: row.parent_id,
        created_at: row.created_at,
        username: row.profiles?.username ?? 'Anonymous'
      };
    }) ?? []);
    setComments(commentResult.data?.map((item: unknown) => {
      const row = item as {
        id: string;
        content: string;
        user_id: string;
        parent_id: string | null;
        likes_count: number;
        created_at: string;
        profiles?: { username?: string };
      };
      return {
        id: row.id,
        content: row.content,
        user_id: row.user_id,
        parent_id: row.parent_id,
        likes_count: row.likes_count,
        created_at: row.created_at,
        username: row.profiles?.username ?? 'Anonymous'
      };
    }) ?? []);

    setHasJoined(true);
  };

  const updateRoomState = async (patch: Partial<RoomStateRecord>) => {
    if (!room?.id) return;
    await supabase.from('room_state').update(patch).eq('room_id', room.id);
  };

  const updateRoom = async (patch: Partial<RoomRecord>) => {
    if (!room?.id) return;
    await supabase.from('rooms').update(patch).eq('id', room.id);
  };

  const sendChatMessage = async () => {
    if (!messageText.trim() || !room?.id || !session?.id || room.is_chat_muted) return;
    await supabase.from('messages').insert({
      room_id: room.id,
      user_id: session.id,
      content: sanitizeText(messageText),
      parent_id: null
    });
    setMessageText('');
  };

  const sendComment = async () => {
    if (!commentText.trim() || !room?.id || !session?.id) return;
    await supabase.from('comments').insert({
      room_id: room.id,
      user_id: session.id,
      content: sanitizeText(commentText),
      parent_id: replyTo ?? null
    });
    setCommentText('');
    setReplyTo(null);
  };

  const likeComment = async (commentId: string) => {
    if (!room?.id || !session?.id) return;
    const { error } = await supabase.from('likes').insert({ comment_id: commentId, user_id: session.id });
    if (!error) {
      await supabase.from('comments').update({ likes_count: 1 }).eq('id', commentId);
    }
  };

  const deleteComment = async (comment: CommentRecord) => {
    if (!session || comment.user_id !== session.id) return;
    await supabase.from('comments').delete().eq('id', comment.id);
  };

  const sendPlayerCommand = (command: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage({ event: 'command', func: command, args }, '*');
  };

  useEffect(() => {
    if (!roomState?.youtube_id) return;
    if (!iframeRef.current?.contentWindow) return;

    sendPlayerCommand('seekTo', [Number(roomState.current_time) || 0, true]);
    if (roomState.is_playing) {
      sendPlayerCommand('playVideo');
    } else {
      sendPlayerCommand('pauseVideo');
    }
  }, [roomState?.youtube_id, roomState?.current_time, roomState?.is_playing]);

  const handlePlayToggle = async () => {
    if (!roomState) return;
    const next = !roomState.is_playing;
    await updateRoomState({ is_playing: next });
    sendPlayerCommand(next ? 'playVideo' : 'pauseVideo');
  };

  const handleSeek = async (seconds: number) => {
    if (!roomState) return;
    await updateRoomState({ current_time: seconds });
    sendPlayerCommand('seekTo', [seconds, true]);
  };

  const handleChangeVideo = async () => {
    const url = window.prompt('Paste a new YouTube URL to switch video');
    if (!url) return;
    const newVideoId = extractYouTubeId(url);
    if (!newVideoId) return;
    await updateRoomState({ youtube_id: newVideoId, current_time: 0, is_playing: false });
  };

  const hostAction = async (action: 'lock' | 'unlock' | 'mute' | 'unmute') => {
    if (action === 'lock') await updateRoom({ is_locked: true });
    if (action === 'unlock') await updateRoom({ is_locked: false });
    if (action === 'mute') await updateRoom({ is_chat_muted: true });
    if (action === 'unmute') await updateRoom({ is_chat_muted: false });
  };

  const youtubeSrc = useMemo(() => {
    if (!roomState?.youtube_id) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `https://www.youtube.com/embed/${roomState.youtube_id}?enablejsapi=1&origin=${origin}&controls=1&modestbranding=1&rel=0`;
  }, [roomState?.youtube_id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-primary" />
        <p className="text-sm text-slate-400">Loading room…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-shell mx-auto max-w-lg text-center">
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-red-300">{error}</p>
      </div>
    );
  }

  if (!room) {
    return <p className="text-center text-slate-400">Room data unavailable.</p>;
  }

  if (!hasJoined) {
    return (
      <div className="page-shell glow-ring mx-auto max-w-md animate-fade-up text-center">
        <span className="eyebrow">Join room</span>
        <h2 className="mt-4 font-display text-2xl font-bold text-white">{room.name}</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          {room.password_hash
            ? 'Enter the room password if you have one, or join without it.'
            : 'Join this watch party to watch and chat with everyone.'}
        </p>
        <div className="mt-8 space-y-4 text-left">
          <Input
            type="password"
            placeholder="Room password (optional)"
            value={passwordPrompt}
            onChange={(event) => setPasswordPrompt(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && joinRoom()}
          />
          {joinError ? (
            <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">{joinError}</p>
          ) : null}
          <Button onClick={joinRoom} size="lg" className="w-full">
            <Play className="h-4 w-4" />
            Join room
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.8fr_1fr]">
      <section className="space-y-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="eyebrow">Now playing</span>
              <h1 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">{room.name}</h1>
              <p className="mt-2 text-sm text-slate-500">
                <span className="text-slate-400">/room/{roomCode}</span>
                <span className="mx-2">·</span>
                <span>{members.length} members</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-slate-300">
                {room.is_locked ? <Lock className="h-4 w-4 text-amber-400" /> : <Unlock className="h-4 w-4 text-emerald-400" />}
                {room.is_locked ? 'Locked' : 'Open'}
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-slate-300">
                <MessageCircle className="h-4 w-4" />
                {room.is_chat_muted ? 'Chat muted' : 'Chat open'}
              </span>
            </div>
          </div>
        </div>

        <div className="glass-card overflow-hidden rounded-2xl p-3 sm:p-4">
          <div className="relative overflow-hidden rounded-xl border border-white/5 bg-black shadow-2xl">
            <iframe ref={iframeRef} className="aspect-video w-full" src={youtubeSrc} allow="autoplay; fullscreen" />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Button onClick={handlePlayToggle} className="w-full">
              {roomState?.is_playing ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
              {roomState?.is_playing ? 'Pause' : 'Play'}
            </Button>
            <Button onClick={() => handleSeek((roomState?.current_time ?? 0) + 10)} variant="outline" className="w-full">
              Seek +10s
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-400">
            <span className="rounded-lg bg-white/[0.04] px-3 py-1.5">{Math.floor(roomState?.current_time ?? 0)}s</span>
            <span className="rounded-lg bg-white/[0.04] px-3 py-1.5">{roomState?.playback_rate?.toFixed(1)}x speed</span>
          </div>
        </div>

        {isHost ? (
          <div className="glass-card rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">Host controls</h2>
              <span className="rounded-lg bg-primary/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">Host</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button onClick={handleChangeVideo} className="w-full">Change video</Button>
              <Button onClick={() => hostAction(room.is_locked ? 'unlock' : 'lock')} variant="outline" className="w-full">
                {room.is_locked ? 'Unlock room' : 'Lock room'}
              </Button>
              <Button onClick={() => hostAction(room.is_chat_muted ? 'unmute' : 'mute')} className="w-full">
                {room.is_chat_muted ? 'Unmute chat' : 'Mute chat'}
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()} className="w-full">
                Refresh state
              </Button>
            </div>
          </div>
        ) : null}

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <MessageCircle className="h-4 w-4 text-primary" />
            </div>
            <h2 className="font-display text-lg font-semibold text-white">Live chat</h2>
          </div>
          <div className="mt-4 space-y-4">
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {messages.map((message) => (
                <div key={message.id} className="rounded-xl border border-white/5 bg-white/[0.03] p-4 transition hover:border-white/10">
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 text-xs font-semibold text-primary">
                        {message.username?.charAt(0).toUpperCase()}
                      </span>
                      <span className="font-medium text-slate-300">{message.username}</span>
                    </div>
                    <span>{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{message.content}</p>
                </div>
              ))}
            </div>
            {room.is_chat_muted ? (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
                Chat is currently muted by the host.
              </div>
            ) : (
              <div className="space-y-3">
                <Textarea value={messageText} onChange={(event) => setMessageText(event.target.value)} placeholder="Write a message..." />
                <Button onClick={sendChatMessage} className="w-full">
                  <Send className="mr-2 h-4 w-4" /> Send message
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      <aside className="space-y-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Online now</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">{Object.keys(onlineUsers).length}</h2>
            </div>
            <RefreshCcw className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-5 space-y-2">
            {Object.entries(onlineUsers).map(([key, presence]) => (
              <div key={key} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3">
                <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 text-sm font-semibold text-primary">
                  {presence.state.username?.charAt(0).toUpperCase()}
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-brand-900 bg-emerald-400" />
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{presence.state.username}</p>
                  <p className="text-xs text-slate-500">{presence.state.isHost ? 'Host' : 'Viewer'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <ShieldCheck className="h-4 w-4 text-primary" />
            </div>
            <h2 className="font-display text-lg font-semibold text-white">Comments</h2>
          </div>
          <div className="mt-4 space-y-3">
            {comments.slice(-6).map((comment) => (
              <div key={comment.id} className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
                      {comment.username?.charAt(0).toUpperCase()}
                    </span>
                    <span className="font-medium text-slate-300">{comment.username}</span>
                  </div>
                  <span>{comment.likes_count} likes</span>
                </div>
                <p className="mt-2 text-sm text-slate-200">{comment.content}</p>
                <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <button type="button" className="rounded-lg px-2 py-1.5 transition hover:bg-white/5 hover:text-white" onClick={() => likeComment(comment.id)}>
                    Like ({comment.likes_count})
                  </button>
                  <div className="flex items-center gap-1">
                    <button type="button" className="rounded-lg px-2 py-1.5 transition hover:bg-white/5 hover:text-white" onClick={() => setReplyTo(comment.id)}>Reply</button>
                    {comment.user_id === session?.id ? (
                      <button type="button" className="rounded-lg px-2 py-1.5 transition hover:bg-white/5 hover:text-red-300" onClick={() => deleteComment(comment)}>
                        <Trash2 className="inline-block h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
            <div className="space-y-3">
              {replyTo ? <p className="text-sm text-slate-400">Replying to a comment</p> : null}
              <Textarea value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Leave a comment..." />
              <Button onClick={sendComment} className="w-full">
                <Star className="mr-2 h-4 w-4" /> Post comment
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
