-- Supabase schema for the Pulse sample (posts, likes, comments, articles).
-- Run in the Supabase SQL editor. Row Level Security is on for every table.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  handle text unique not null check (handle ~ '^[a-z0-9_]{3,20}$')
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 280),
  -- Path inside the "post-images" storage bucket, never a full URL, so users
  -- can't make other people's feeds load images from arbitrary hosts.
  image_path text check (image_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9_-]{1,64}\.(jpg|jpeg|png|webp)$'),
  created_at timestamptz not null default now()
);
create index posts_created_at_idx on public.posts (created_at desc);

create table public.likes (
  post_id uuid references public.posts on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  primary key (post_id, user_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts on delete cascade,
  author_id uuid not null references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  body text not null,
  category text not null check (category in ('Tech', 'Business', 'Sports', 'World')),
  source text not null,
  image_url text,
  read_minutes int not null default 3,
  published_at timestamptz not null default now()
);

-- Feed view with counts, plus whether the signed-in user liked each post.
create view public.posts_with_counts with (security_invoker = true) as
select p.id, p.body, p.image_path, p.created_at,
       pr.name as author_name, pr.handle as author_handle,
       (select count(*) from public.likes l where l.post_id = p.id)::int as like_count,
       (select count(*) from public.comments c where c.post_id = p.id)::int as comment_count,
       exists (select 1 from public.likes l where l.post_id = p.id and l.user_id = auth.uid()) as liked_by_me
from public.posts p join public.profiles pr on pr.id = p.author_id;

-- Like / unlike in one call, always as the signed-in user.
create function public.set_like(p_post_id uuid, p_liked boolean) returns void
language sql security invoker as $$
  delete from public.likes where post_id = p_post_id and user_id = auth.uid() and not p_liked;
  insert into public.likes (post_id, user_id) select p_post_id, auth.uid() where p_liked
  on conflict do nothing;
$$;

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.articles enable row level security;

create policy "profiles are public" on public.profiles for select using (true);
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "posts are public" on public.posts for select using (true);
create policy "write own posts" on public.posts for insert
  with check (auth.uid() = author_id and (image_path is null or image_path like auth.uid()::text || '/%'));
create policy "delete own posts" on public.posts for delete using (auth.uid() = author_id);
create policy "likes are public" on public.likes for select using (true);
create policy "own likes" on public.likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "comments are public" on public.comments for select using (true);
create policy "write own comments" on public.comments for insert with check (auth.uid() = author_id);
create policy "articles are public" on public.articles for select using (true);
-- Articles are written by editors with the service role key, never from the app.
