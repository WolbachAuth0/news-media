-- The Signal0 — database schema
-- RLS is enabled on every table with zero policies (default-deny for anon/authenticated).
-- All reads and writes go through the server-only service-role Supabase client
-- (server/utils/supabase.ts), which bypasses RLS entirely. "Public browsing" is an
-- API-layer decision (which /api routes require a token), not an RLS-layer one.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sort_order int not null
);

alter table categories enable row level security;

-- ---------------------------------------------------------------------------
-- articles
-- ---------------------------------------------------------------------------
create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories (id),
  slug text not null unique,
  title text not null unique,
  teaser text not null,
  body text not null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists articles_category_id_idx on articles (category_id);

alter table articles enable row level security;

-- ---------------------------------------------------------------------------
-- article_reads — the metering ledger.
-- unique(owner_sub, article_id) both dedupes re-reads and makes
-- count(*) where owner_sub = :x the caller's current read count.
-- ---------------------------------------------------------------------------
create table if not exists article_reads (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references articles (id) on delete cascade,
  owner_sub text not null,
  read_at timestamptz not null default now(),
  unique (owner_sub, article_id)
);

create index if not exists article_reads_owner_sub_idx on article_reads (owner_sub);

alter table article_reads enable row level security;

-- ---------------------------------------------------------------------------
-- bookmarks
-- ---------------------------------------------------------------------------
create table if not exists bookmarks (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references articles (id) on delete cascade,
  user_sub text not null,
  created_at timestamptz not null default now(),
  unique (user_sub, article_id)
);

create index if not exists bookmarks_user_sub_idx on bookmarks (user_sub);

alter table bookmarks enable row level security;

-- ---------------------------------------------------------------------------
-- comments — hard delete, no soft-delete column.
-- author_name is a client-supplied display label (access tokens typically don't
-- carry name/email); user_sub is always derived server-side from the validated
-- bearer token, never from client input.
-- ---------------------------------------------------------------------------
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references articles (id) on delete cascade,
  user_sub text not null,
  author_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists comments_article_id_idx on comments (article_id);

alter table comments enable row level security;

-- ---------------------------------------------------------------------------
-- user_subscriptions — mocked subscription flag. Row absence = not subscribed.
-- ---------------------------------------------------------------------------
create table if not exists user_subscriptions (
  sub text primary key,
  is_subscribed boolean not null default false,
  subscribed_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table user_subscriptions enable row level security;

-- ---------------------------------------------------------------------------
-- check_and_record_read — atomic metering check.
--
-- Re-reading an already-unlocked article is free forever (dedup by
-- (owner_sub, article_id), not a view counter). Otherwise, the caller's
-- read count must stay under p_limit, or a subscribed caller passes p_limit
-- as a very large number from the application layer to mean "unlimited".
--
-- An advisory xact lock on owner_sub serializes concurrent calls for the same
-- caller so two simultaneous requests can't both read count < limit and both
-- insert distinct articles, pushing the caller over the limit. The lock is
-- scoped to the calling transaction and is released automatically when it ends.
-- ---------------------------------------------------------------------------
create or replace function check_and_record_read(
  p_owner_sub text,
  p_article_id uuid,
  p_limit int
)
returns table (allowed boolean, already_unlocked boolean, read_count int)
language plpgsql
as $$
declare
  v_already_unlocked boolean;
  v_count int;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_owner_sub, 0));

  select exists (
    select 1 from article_reads
    where owner_sub = p_owner_sub and article_id = p_article_id
  ) into v_already_unlocked;

  if v_already_unlocked then
    select count(*) into v_count from article_reads where owner_sub = p_owner_sub;
    return query select true, true, v_count;
    return;
  end if;

  select count(*) into v_count from article_reads where owner_sub = p_owner_sub;

  if v_count >= p_limit then
    return query select false, false, v_count;
    return;
  end if;

  insert into article_reads (owner_sub, article_id) values (p_owner_sub, p_article_id);

  return query select true, false, v_count + 1;
end;
$$;
