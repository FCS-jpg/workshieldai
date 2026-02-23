-- ============================================================
-- WorkShield AI — Database Schema
-- Run this in your Supabase project SQL Editor:
-- https://supabase.com/dashboard/project/jvnoyjouuwokqqxbwviq/sql
-- ============================================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLE: shift_logs
-- Stores each shift a user logs, along with the AI analysis.
-- ============================================================
create table if not exists public.shift_logs (
    id          uuid primary key default uuid_generate_v4(),
    user_id     uuid not null references auth.users(id) on delete cascade,

    -- Shift data entered by the user
    shift_date  date not null,
    hours       numeric(5, 2) not null check (hours > 0),
    notes       text not null,

    -- AI analysis results
    ai_flag     text not null default 'Pending',
    icon_type   text not null default 'activity' check (icon_type in ('alert', 'activity')),
    color       text not null default 'text-emerald-500',
    bg          text not null default 'bg-emerald-500/10',

    created_at  timestamptz not null default now()
);

-- Index for fast per-user queries ordered by date
create index if not exists shift_logs_user_date_idx
    on public.shift_logs(user_id, shift_date desc);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Users can only read/write their own shifts.
-- ============================================================
alter table public.shift_logs enable row level security;

-- Policy: SELECT — users can only read their own rows
create policy "Users can read own shift logs"
    on public.shift_logs
    for select
    using (auth.uid() = user_id);

-- Policy: INSERT — users can only insert rows for themselves
create policy "Users can insert own shift logs"
    on public.shift_logs
    for insert
    with check (auth.uid() = user_id);

-- Policy: DELETE — users can only delete their own rows
create policy "Users can delete own shift logs"
    on public.shift_logs
    for delete
    using (auth.uid() = user_id);

-- ============================================================
-- GRANT permissions to the anonymous + authenticated roles
-- ============================================================
grant select, insert, delete on public.shift_logs to anon, authenticated;

-- ============================================================
-- DONE. Your shift_logs table is ready.
-- ============================================================
