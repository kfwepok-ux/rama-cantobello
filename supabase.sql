-- Execute no Supabase > SQL Editor
create extension if not exists pgcrypto;

create table if not exists public.lista_espera (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  whatsapp text not null,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.lista_espera enable row level security;

-- Como a landing usa uma API serverless na Vercel com SERVICE_ROLE_KEY,
-- não é necessário criar policy pública de insert.
-- A chave SERVICE_ROLE_KEY nunca deve ir no HTML/front-end.
