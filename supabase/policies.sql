-- Table grants (required for RLS policies to take effect for client roles)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on all tables in schema public to anon;

-- Membership helper (security definer bypasses RLS to avoid infinite policy recursion)
create or replace function public.is_room_member(p_room_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.room_members
    where room_id = p_room_id
      and user_id = auth.uid()
      and active = true
  );
$$;

grant execute on function public.is_room_member(uuid) to authenticated;

-- Join room helper (security definer bypasses RLS for membership insert/update)
create or replace function public.join_room(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_host_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select host_id into v_host_id from public.rooms where id = p_room_id;
  if v_host_id is null then
    raise exception 'Room not found';
  end if;

  insert into public.room_members (room_id, user_id, is_host, is_muted, active)
  values (
    p_room_id,
    auth.uid(),
    auth.uid() = v_host_id,
    false,
    true
  )
  on conflict (room_id, user_id) do update
  set
    active = true,
    is_host = (auth.uid() = v_host_id);
end;
$$;

grant execute on function public.join_room(uuid) to authenticated;

-- Enable row level security for all tables
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.room_state enable row level security;
alter table public.messages enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.reports enable row level security;

-- profiles policies
drop policy if exists "Profiles are visible to authenticated users" on public.profiles;
create policy "Profiles are visible to authenticated users" on public.profiles
  for select using (auth.role() = 'authenticated');

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "Users can insert profile row for self" on public.profiles;
create policy "Users can insert profile row for self" on public.profiles
  for insert with check (auth.uid() = id);

-- rooms policies
drop policy if exists "Public and member rooms are visible" on public.rooms;
drop policy if exists "Authenticated users can lookup rooms" on public.rooms;
create policy "Authenticated users can lookup rooms" on public.rooms
  for select using (auth.role() = 'authenticated');
drop policy if exists "Users can create rooms" on public.rooms;
create policy "Users can create rooms" on public.rooms
  for insert with check (auth.role() = 'authenticated' and host_id = auth.uid());
drop policy if exists "Room host can update room settings" on public.rooms;
create policy "Room host can update room settings" on public.rooms
  for update using (auth.uid() = host_id);
drop policy if exists "Room host can delete room" on public.rooms;
create policy "Room host can delete room" on public.rooms
  for delete using (auth.uid() = host_id);

-- room_members policies
drop policy if exists "Room members can view membership" on public.room_members;
create policy "Room members can view membership" on public.room_members
  for select using (
    auth.role() = 'authenticated' and (
      public.is_room_member(room_id)
      or auth.uid() = (select host_id from public.rooms where id = room_id)
    )
  );
drop policy if exists "Users can join rooms" on public.room_members;
create policy "Users can join rooms" on public.room_members
  for insert
  to authenticated
  with check (user_id = auth.uid());
drop policy if exists "Members can update own membership" on public.room_members;
create policy "Members can update own membership" on public.room_members
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
drop policy if exists "Host can manage membership" on public.room_members;
create policy "Host can manage membership" on public.room_members
  for update using (auth.uid() = (select host_id from public.rooms where id = room_id));

-- room_state policies
drop policy if exists "Room state is visible to room members" on public.room_state;
create policy "Room state is visible to room members" on public.room_state
  for select using (
    auth.role() = 'authenticated' and (
      public.is_room_member(room_id)
      or auth.uid() = (select host_id from public.rooms where id = room_id)
    )
  );
drop policy if exists "Host can update room state" on public.room_state;
create policy "Host can update room state" on public.room_state
  for update using (
    auth.uid() = (select host_id from public.rooms where id = room_id)
  );
drop policy if exists "Room state can be inserted when creating rooms" on public.room_state;
create policy "Room state can be inserted when creating rooms" on public.room_state
  for insert with check (
    auth.role() = 'authenticated' and exists (
      select 1 from public.rooms r where r.id = room_id and r.host_id = auth.uid()
    )
  );

-- messages policies
drop policy if exists "Room messages are visible to members" on public.messages;
create policy "Room messages are visible to members" on public.messages
  for select using (
    auth.role() = 'authenticated' and public.is_room_member(room_id)
  );
drop policy if exists "Users can insert messages" on public.messages;
create policy "Users can insert messages" on public.messages
  for insert with check (
    auth.uid() = user_id and public.is_room_member(room_id)
  );
drop policy if exists "Users can delete own messages" on public.messages;
create policy "Users can delete own messages" on public.messages
  for delete using (auth.uid() = user_id);
drop policy if exists "Users can update own messages" on public.messages;
create policy "Users can update own messages" on public.messages
  for update using (auth.uid() = user_id);

-- comments policies
drop policy if exists "Room comments are visible to members" on public.comments;
create policy "Room comments are visible to members" on public.comments
  for select using (
    auth.role() = 'authenticated' and public.is_room_member(room_id)
  );
drop policy if exists "Users can insert comments" on public.comments;
create policy "Users can insert comments" on public.comments
  for insert with check (
    auth.uid() = user_id and public.is_room_member(room_id)
  );
drop policy if exists "Users can update own comments" on public.comments;
create policy "Users can update own comments" on public.comments
  for update using (auth.uid() = user_id);
drop policy if exists "Users can delete own comments" on public.comments;
create policy "Users can delete own comments" on public.comments
  for delete using (auth.uid() = user_id);

-- likes policies
drop policy if exists "Users can like comments" on public.likes;
create policy "Users can like comments" on public.likes
  for insert with check (
    auth.uid() = user_id and public.is_room_member(
      (select c.room_id from public.comments c where c.id = comment_id)
    )
  );
drop policy if exists "Users can view likes" on public.likes;
create policy "Users can view likes" on public.likes
  for select using (auth.role() = 'authenticated');

-- reports policies
drop policy if exists "Users can insert reports" on public.reports;
create policy "Users can insert reports" on public.reports
  for insert with check (auth.uid() = user_id);
drop policy if exists "Admins can view reports" on public.reports;
create policy "Admins can view reports" on public.reports
  for select using (auth.role() = 'authenticated');
drop policy if exists "Admins can update reports" on public.reports;
create policy "Admins can update reports" on public.reports
  for update using (auth.role() = 'authenticated');
