create extension if not exists "pgcrypto";

create type public.post_category as enum (
  'Food',
  'Clothing',
  'Volunteering',
  'Donation',
  'Community Help',
  'Other'
);

create type public.media_type as enum ('image', 'video');
create type public.reaction_type as enum ('LOVE', 'BLESSED', 'RESPECT', 'INSPIRED');
create type public.bp_reason as enum (
  'POST_CREATED',
  'REACTION_RECEIVED',
  'REACTION_REMOVED',
  'REWARD_REDEEMED_MOCK'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  username text not null unique check (username ~ '^[A-Za-z0-9_]{3,24}$'),
  bio text check (char_length(bio) <= 180),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  media_url text not null,
  media_type public.media_type not null,
  caption text not null check (char_length(caption) between 4 and 500),
  category public.post_category not null default 'Other',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type public.reaction_type not null,
  created_at timestamptz not null default now(),
  unique (post_id, user_id, type)
);

create table public.blessing_point_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  points integer not null,
  reason public.bp_reason not null,
  post_id uuid references public.posts(id) on delete set null,
  reaction_id uuid references public.reactions(id) on delete set null,
  reward_id text,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (
    (reason = 'POST_CREATED' and points = 50) or
    (reason = 'REACTION_RECEIVED' and points = 5) or
    (reason = 'REACTION_REMOVED' and points = -5) or
    (reason = 'REWARD_REDEEMED_MOCK' and points < 0)
  )
);

create table public.mock_rewards (
  id text primary key,
  name text not null,
  bp_cost integer not null check (bp_cost > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.mock_redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reward_id text not null references public.mock_rewards(id),
  bp_cost integer not null check (bp_cost > 0),
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null default 'MVP placeholder report',
  created_at timestamptz not null default now(),
  unique (post_id, reporter_id)
);

create index profiles_username_idx on public.profiles (lower(username));
create index posts_user_created_idx on public.posts (user_id, created_at desc);
create index posts_created_idx on public.posts (created_at desc);
create index reactions_post_idx on public.reactions (post_id);
create index bp_user_created_idx on public.blessing_point_transactions (user_id, created_at desc);
create index bp_reason_idx on public.blessing_point_transactions (reason);

insert into public.mock_rewards (id, name, bp_cost) values
  ('coffee-5', '$5 Coffee Gift Card', 500),
  ('grocery-10', '$10 Grocery Gift Card', 1000),
  ('gift-25', '$25 Amazon/Target-style Gift Card', 2500)
on conflict (id) do update set name = excluded.name, bp_cost = excluded.bp_cost;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger posts_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1), 'Kind Neighbor'),
    lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1), 'user_' || substr(new.id::text, 1, 8)), '[^A-Za-z0-9_]', '_', 'g'))
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.current_bp(p_user_id uuid)
returns integer
language sql
stable
as $$
  select coalesce(sum(points), 0)::integer
  from public.blessing_point_transactions
  where user_id = p_user_id;
$$;

create or replace function public.create_post_with_bp(
  p_caption text,
  p_media_url text,
  p_media_type public.media_type,
  p_category public.post_category
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_post_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  insert into public.posts (user_id, caption, media_url, media_type, category)
  values (auth.uid(), trim(p_caption), p_media_url, p_media_type, p_category)
  returning id into v_post_id;

  insert into public.blessing_point_transactions (user_id, points, reason, post_id, actor_id)
  values (auth.uid(), 50, 'POST_CREATED', v_post_id, auth.uid());

  return v_post_id;
end;
$$;

create or replace function public.toggle_reaction(
  p_post_id uuid,
  p_type public.reaction_type
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid;
  v_reaction_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select user_id into v_owner_id from public.posts where id = p_post_id;

  if v_owner_id is null then
    raise exception 'Post not found';
  end if;

  if v_owner_id = auth.uid() then
    raise exception 'Self reactions are not allowed';
  end if;

  select id into v_reaction_id
  from public.reactions
  where post_id = p_post_id and user_id = auth.uid() and type = p_type;

  if v_reaction_id is not null then
    delete from public.reactions where id = v_reaction_id;

    insert into public.blessing_point_transactions (user_id, points, reason, post_id, reaction_id, actor_id)
    values (v_owner_id, -5, 'REACTION_REMOVED', p_post_id, v_reaction_id, auth.uid());

    return 'removed';
  end if;

  insert into public.reactions (post_id, user_id, type)
  values (p_post_id, auth.uid(), p_type)
  returning id into v_reaction_id;

  insert into public.blessing_point_transactions (user_id, points, reason, post_id, reaction_id, actor_id)
  values (v_owner_id, 5, 'REACTION_RECEIVED', p_post_id, v_reaction_id, auth.uid());

  return 'added';
end;
$$;

create or replace function public.mock_redeem_reward(p_reward_id text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cost integer;
  v_balance integer;
  v_redemption_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select bp_cost into v_cost
  from public.mock_rewards
  where id = p_reward_id and active = true;

  if v_cost is null then
    raise exception 'Reward not found';
  end if;

  v_balance := public.current_bp(auth.uid());

  if v_balance < v_cost then
    raise exception 'Insufficient Blessing Points';
  end if;

  insert into public.mock_redemptions (user_id, reward_id, bp_cost)
  values (auth.uid(), p_reward_id, v_cost)
  returning id into v_redemption_id;

  insert into public.blessing_point_transactions (user_id, points, reason, reward_id, actor_id)
  values (auth.uid(), -v_cost, 'REWARD_REDEEMED_MOCK', p_reward_id, auth.uid());

  return v_redemption_id;
end;
$$;

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.reactions enable row level security;
alter table public.blessing_point_transactions enable row level security;
alter table public.mock_rewards enable row level security;
alter table public.mock_redemptions enable row level security;
alter table public.reports enable row level security;

create policy "Profiles are public" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Posts are public" on public.posts for select using (true);
create policy "Users insert own posts" on public.posts for insert with check (auth.uid() = user_id);
create policy "Users update own posts" on public.posts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own posts" on public.posts for delete using (auth.uid() = user_id);

create policy "Reactions are public" on public.reactions for select using (true);
create policy "Users insert own reactions only" on public.reactions
for insert with check (
  auth.uid() = user_id and
  not exists (select 1 from public.posts where posts.id = post_id and posts.user_id = auth.uid())
);
create policy "Users delete own reactions" on public.reactions for delete using (auth.uid() = user_id);

create policy "Users can read visible BP totals" on public.blessing_point_transactions for select using (true);
create policy "Rewards are public" on public.mock_rewards for select using (active = true);
create policy "Users read own redemptions" on public.mock_redemptions for select using (auth.uid() = user_id);
create policy "Users create own reports" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Users read own reports" on public.reports for select using (auth.uid() = reporter_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kindness-media',
  'kindness-media',
  true,
  26214400,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Public media read" on storage.objects for select using (bucket_id in ('kindness-media', 'avatars'));
create policy "Users upload own media" on storage.objects for insert with check (
  bucket_id in ('kindness-media', 'avatars') and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "Users update own media" on storage.objects for update using (
  bucket_id in ('kindness-media', 'avatars') and auth.uid()::text = (storage.foldername(name))[1]
);
