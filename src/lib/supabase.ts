import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// True when .env has real credentials
export const isSupabaseConfigured = Boolean(
  url && key && !url.includes("placeholder")
);

// Safe to call even without credentials — just won't actually reach Supabase
export const supabase = createClient(
  url ?? "https://placeholder.supabase.co",
  key ?? "placeholder-anon-key"
);

export type SupabaseProfile = {
  id: string;
  email: string;
  name: string;
  role: "social_media" | "marketing" | "ead";
};

/*
  ── Supabase setup SQL (run once in the SQL editor) ──────────────────────────

  create table public.profiles (
    id   uuid primary key references auth.users on delete cascade,
    email text not null,
    name  text not null,
    role  text not null default 'ead'
      check (role in ('social_media', 'marketing', 'ead'))
  );

  -- Allow users to read/update their own profile
  alter table public.profiles enable row level security;

  create policy "Users can view own profile"
    on public.profiles for select using (auth.uid() = id);

  create policy "Users can update own profile"
    on public.profiles for update using (auth.uid() = id);

  -- Allow service role to insert on first login (via upsert below)
  create policy "Service can insert profiles"
    on public.profiles for insert with check (true);
*/
