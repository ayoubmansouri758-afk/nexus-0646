-- Future Museum 2046 — schéma Supabase reconstitué depuis le code du dépôt
-- https://github.com/ayoubbenabide0-debug/future-museum-2046
--
-- Le dépôt ne contient ni dump SQL, ni `.env`, ni lignes de données : il ne
-- contient que les requêtes `supabase.from(...)`. Ce fichier décrit donc le
-- schéma attendu par ce backend, pas son contenu. Pour importer les vraies
-- lignes, il faut un export SQL (ou SUPABASE_URL + SUPABASE_ANON_KEY).
--
-- Correspondance avec NEXUS 0646 (voir 20261204010000_future_museum_compat.sql) :
--   eres               -> public.eres (déjà créée, mêmes annee_debut/annee_fin)
--   jalons             -> vue public.jalons sur public.donnees
--   competences_vertes -> public.competences_vertes (créée, vide)
--   plan_action        -> public.plan_action (créée, vide)

create table if not exists public.eres (
  id           text primary key,
  libelle      text not null,
  description  text,
  annee_debut  int4 not null,
  annee_fin    int4 not null,
  check (annee_debut <= annee_fin)
);

create table if not exists public.jalons (
  id           uuid primary key default gen_random_uuid(),
  annee        int4 not null,
  titre        text not null,
  description  text,
  categorie    text,
  created_at   timestamptz default now()
);
create index if not exists idx_jalons_annee on public.jalons (annee);

create table if not exists public.competences_vertes (
  id           uuid primary key default gen_random_uuid(),
  ordre        int2 not null,
  competence   text not null,
  description  text,
  niveau       text not null check (niveau in ('parfaite', 'extra')),
  created_at   timestamptz default now()
);
create index if not exists idx_competences_vertes_ordre on public.competences_vertes (ordre);

create table if not exists public.plan_action (
  id           uuid primary key default gen_random_uuid(),
  etape        int2 not null,
  titre        text,
  description  text,
  created_at   timestamptz default now()
);
create index if not exists idx_plan_action_etape on public.plan_action (etape);

-- Le backend d'origine lit ces tables avec la clé anon : lecture publique.
alter table public.eres enable row level security;
alter table public.jalons enable row level security;
alter table public.competences_vertes enable row level security;
alter table public.plan_action enable row level security;

drop policy if exists "lecture publique" on public.eres;
drop policy if exists "lecture publique" on public.jalons;
drop policy if exists "lecture publique" on public.competences_vertes;
drop policy if exists "lecture publique" on public.plan_action;

create policy "lecture publique" on public.eres for select using (true);
create policy "lecture publique" on public.jalons for select using (true);
create policy "lecture publique" on public.competences_vertes for select using (true);
create policy "lecture publique" on public.plan_action for select using (true);
