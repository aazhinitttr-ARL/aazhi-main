-- ============================================================================
-- ARL / UWARL CMS — Supabase (Postgres) schema  (hardened + idempotent)
-- Run this in the Supabase Dashboard > SQL Editor. Safe to run multiple times.
--
-- Notes:
--  * JSON payloads are stored as TEXT to match the backend's `JSONText` type
--    (the FastAPI layer serializes/deserializes JSON itself). Do NOT switch
--    these to jsonb unless you also change app/json_type.py. The CHECK
--    constraints below still guarantee the stored text is well-formed JSON.
--  * The FastAPI backend connects with the `postgres` / service role, which
--    bypasses Row Level Security, so the API keeps working. RLS is enabled
--    (with no policies) and privileges are revoked so the public anon /
--    authenticated Supabase API keys cannot read or write these tables.
--  * Everything is wrapped in a single transaction and every statement is
--    idempotent, so re-running only adds what is missing.
-- ============================================================================

begin;

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";   -- gen_random_uuid()

-- ---------------------------------------------------------------------------
-- Shared helper: keep updated_at accurate even for direct SQL edits
-- (the app sets it too, but this guarantees it at the DB level).
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at := now();
    return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------------
create table if not exists public.users (
    id              text primary key default gen_random_uuid()::text,
    email           text not null unique,
    hashed_password text,
    full_name       text not null,
    role            text not null default 'viewer',
    status          text not null default 'active',
    auth_provider   text not null default 'local',
    profile_photo   text,
    created_at      timestamptz not null default now()
);
create index        if not exists ix_users_email       on public.users (email);
create unique index if not exists ux_users_email_lower on public.users (lower(email));  -- case-insensitive uniqueness

-- ---------------------------------------------------------------------------
-- records  (generic typed content; all fields live in the JSON `data` blob)
-- ---------------------------------------------------------------------------
create table if not exists public.records (
    id         text primary key default gen_random_uuid()::text,
    type       text not null,
    data       text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create index if not exists ix_records_type            on public.records (type);
create index if not exists ix_records_updated_at       on public.records (updated_at desc);
create index if not exists ix_records_type_updated_at  on public.records (type, updated_at desc);  -- GET /api/records?type= ordered

-- ---------------------------------------------------------------------------
-- datasets  (key/value collections, e.g. people-members, research-projects)
-- ---------------------------------------------------------------------------
create table if not exists public.datasets (
    key        text primary key,
    data       text not null,
    updated_at timestamptz not null default now()
);
create index if not exists ix_datasets_updated_at on public.datasets (updated_at desc);

-- ---------------------------------------------------------------------------
-- site_settings  (single JSON blob, id = 1)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
    id         integer primary key default 1,
    data       text not null default '{}',
    updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- assets  (uploaded media metadata; bytes live in Supabase Storage)
-- ---------------------------------------------------------------------------
create table if not exists public.assets (
    id          text primary key default gen_random_uuid()::text,
    url         text not null,
    file_type   text not null,
    file_name   text not null,
    alt_text    text not null default '',
    category    text not null default '',
    uploaded_at timestamptz not null default now()
);
create index if not exists ix_assets_category    on public.assets (category);
create index if not exists ix_assets_uploaded_at on public.assets (uploaded_at desc);

-- ---------------------------------------------------------------------------
-- audit_logs
-- ---------------------------------------------------------------------------
create table if not exists public.audit_logs (
    id             text primary key default gen_random_uuid()::text,
    timestamp      timestamptz not null default now(),
    operator_email text not null,
    action         text not null,
    entity_type    text,
    entity_id      text,
    details        text
);
create index if not exists ix_audit_logs_timestamp      on public.audit_logs (timestamp desc);
create index if not exists ix_audit_logs_operator_email on public.audit_logs (operator_email);
create index if not exists ix_audit_logs_entity         on public.audit_logs (entity_type, entity_id);

-- ---------------------------------------------------------------------------
-- password_reset_tokens
-- ---------------------------------------------------------------------------
create table if not exists public.password_reset_tokens (
    id         text primary key default gen_random_uuid()::text,
    user_id    text not null,
    token      text not null unique,
    expires_at timestamptz not null,
    used       boolean not null default false,
    created_at timestamptz not null default now()
);
create index if not exists ix_password_reset_tokens_user_id on public.password_reset_tokens (user_id);
create index if not exists ix_password_reset_tokens_token   on public.password_reset_tokens (token);
-- Fast lookup of live (unused, unexpired) tokens.
create index if not exists ix_password_reset_tokens_active
    on public.password_reset_tokens (user_id, expires_at)
    where used = false;

-- ---------------------------------------------------------------------------
-- Data-integrity constraints (idempotent: added only if missing).
-- These reject bad enum values, malformed JSON, orphan tokens, and enforce
-- the single-row site_settings invariant.
-- ---------------------------------------------------------------------------
do $$
begin
    -- users enums
    if not exists (select 1 from pg_constraint where conname = 'chk_users_role') then
        alter table public.users
            add constraint chk_users_role check (role in ('super_admin','editor','viewer'));
    end if;
    if not exists (select 1 from pg_constraint where conname = 'chk_users_status') then
        alter table public.users
            add constraint chk_users_status check (status in ('active','inactive'));
    end if;
    if not exists (select 1 from pg_constraint where conname = 'chk_users_auth_provider') then
        alter table public.users
            add constraint chk_users_auth_provider check (auth_provider in ('local','google'));
    end if;

    -- assets file type
    if not exists (select 1 from pg_constraint where conname = 'chk_assets_file_type') then
        alter table public.assets
            add constraint chk_assets_file_type check (file_type in ('image','document','video'));
    end if;

    -- site_settings must always be the single row id = 1
    if not exists (select 1 from pg_constraint where conname = 'chk_site_settings_singleton') then
        alter table public.site_settings
            add constraint chk_site_settings_singleton check (id = 1);
    end if;

    -- JSON validity guards (text column must parse as JSON)
    if not exists (select 1 from pg_constraint where conname = 'chk_records_data_json') then
        alter table public.records
            add constraint chk_records_data_json check ((data)::jsonb is not null);
    end if;
    if not exists (select 1 from pg_constraint where conname = 'chk_datasets_data_json') then
        alter table public.datasets
            add constraint chk_datasets_data_json check ((data)::jsonb is not null);
    end if;
    if not exists (select 1 from pg_constraint where conname = 'chk_site_settings_data_json') then
        alter table public.site_settings
            add constraint chk_site_settings_data_json check ((data)::jsonb is not null);
    end if;

    -- Referential integrity: reset tokens belong to a user; drop with the user.
    if not exists (select 1 from pg_constraint where conname = 'fk_prt_user') then
        alter table public.password_reset_tokens
            add constraint fk_prt_user
            foreign key (user_id) references public.users (id) on delete cascade;
    end if;
end
$$;

-- ---------------------------------------------------------------------------
-- updated_at triggers (records / datasets / site_settings)
-- ---------------------------------------------------------------------------
drop trigger if exists trg_records_updated_at       on public.records;
create trigger trg_records_updated_at
    before update on public.records
    for each row execute function public.set_updated_at();

drop trigger if exists trg_datasets_updated_at      on public.datasets;
create trigger trg_datasets_updated_at
    before update on public.datasets
    for each row execute function public.set_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
    before update on public.site_settings
    for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Seed default super admin (the backend also auto-seeds this on startup).
-- Password below is the bcrypt hash of "adminaazhi123".
-- ---------------------------------------------------------------------------
insert into public.users (email, full_name, role, status, auth_provider, hashed_password)
values (
    'adminaazhi@gmail.com',
    'Super Admin',
    'super_admin',
    'active',
    'local',
    '$2b$12$776mjiHKueC1khDnvdzFeuc/MqNcF04Xb6dQfSF5l7Th7PvxjRxRW'  -- bcrypt("adminaazhi123")
)
on conflict (email) do nothing;

-- ---------------------------------------------------------------------------
-- Lock the tables down from the public Supabase API keys.
-- The FastAPI backend uses the postgres/service role and bypasses RLS, so it
-- is unaffected. RLS with no policies denies anon/authenticated row access;
-- the REVOKEs remove table privileges as defense in depth.
-- ---------------------------------------------------------------------------
alter table public.users                 enable row level security;
alter table public.records               enable row level security;
alter table public.datasets              enable row level security;
alter table public.site_settings         enable row level security;
alter table public.assets                enable row level security;
alter table public.audit_logs            enable row level security;
alter table public.password_reset_tokens enable row level security;

revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

commit;
