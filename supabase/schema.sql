-- Voicebox · AI Marketing Director for SMEs
-- Free-tier Supabase Postgres Schema (7 tables + Row-Level Security)

create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null,
  handle text,
  website text,
  vertical text not null default 'cafe',
  tagline text,
  offerings jsonb not null default '[]'::jsonb,
  target_audience text,
  primary_cta text,
  monthly_priorities text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists brand_sources (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  source_type text not null check (source_type in ('pdf', 'website', 'instagram', 'sample_captions', 'manual_notes')),
  source_ref text,
  extracted_text text,
  extracted_facts jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists voice_profiles (
  id uuid primary key default gen_random_uuid(),
  business_id uuid unique not null references businesses(id) on delete cascade,
  energy smallint not null default 0 check (energy between 0 and 2),
  verbosity smallint not null default 0 check (verbosity between 0 and 1),
  emoji_level smallint not null default 1 check (emoji_level between 0 and 2),
  use_local_flavour boolean not null default true,
  rules text[] not null default '{}',
  never_says text[] not null default '{}',
  style_notes text[] not null default '{}',
  facts text[] not null default '{}',
  guardrails text[] not null default '{}',
  liked_phrases text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists visual_profiles (
  id uuid primary key default gen_random_uuid(),
  business_id uuid unique not null references businesses(id) on delete cascade,
  preferred_styles text[] not null default '{}',
  brand_colors text[] not null default '{}',
  shooting_constraints text[] not null default '{}',
  mood_keywords text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists locations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  languages text not null default 'English',
  local_words text[] not null default '{}',
  cultural_notes text default '',
  created_at timestamptz not null default now()
);

create table if not exists content_calendars (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  month_key text not null,
  posts_per_week smallint not null default 3,
  monthly_priorities jsonb not null default '[]'::jsonb,
  pillar_mix jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists calendar_posts (
  id uuid primary key default gen_random_uuid(),
  calendar_id uuid not null references content_calendars(id) on delete cascade,
  location_id uuid references locations(id) on delete set null,
  scheduled_date date not null,
  entry_mode text not null default 'ai_suggested' check (entry_mode in ('ai_suggested', 'owner_idea', 'existing_media')),
  owner_idea_prompt text,
  pillar text not null,
  caption_text text not null,
  visual_brief jsonb not null default '{}'::jsonb,
  visual_locked boolean not null default false,
  uploaded_photo_url text,
  visual_match_note text,
  status text not null default 'draft' check (status in ('draft', 'approved', 'shot_ready', 'posted')),
  updated_at timestamptz not null default now()
);

-- Enable Row-Level Security on all tables
alter table businesses enable row level security;
alter table brand_sources enable row level security;
alter table voice_profiles enable row level security;
alter table visual_profiles enable row level security;
alter table locations enable row level security;
alter table content_calendars enable row level security;
alter table calendar_posts enable row level security;

create policy "Owners manage their businesses"
  on businesses for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Owners manage brand_sources"
  on brand_sources for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "Owners manage voice_profiles"
  on voice_profiles for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "Owners manage visual_profiles"
  on visual_profiles for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "Owners manage locations"
  on locations for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "Owners manage content_calendars"
  on content_calendars for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "Owners manage calendar_posts"
  on calendar_posts for all
  using (exists (
    select 1 from content_calendars c
    join businesses b on b.id = c.business_id
    where c.id = calendar_id and b.owner_id = auth.uid()
  ));
