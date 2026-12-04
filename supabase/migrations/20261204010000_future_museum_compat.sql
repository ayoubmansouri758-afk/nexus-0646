-- Compatibilité avec le schéma Supabase de Future Museum 2046
-- (ayoubbenabide0-debug/future-museum-2046).
--
-- Ce backend lit quatre tables : eres, jalons, competences_vertes, plan_action.
-- - eres existe déjà (mêmes annee_debut / annee_fin) ;
-- - jalons devient une vue sur donnees, pour servir les mêmes requêtes ;
-- - les deux tables GreenSkill sont créées vides : leurs lignes viendront d'un
--   export Supabase, jamais inventées par le musée.
--
-- Voir aussi supabase/reference/future-museum-2046-schema.sql.

create or replace view public.jalons with (security_invoker = true) as
select id,
       annee,
       titre,
       description,
       categorie,
       nature,
       source_id,
       source_url,
       created_at
from public.donnees;

create table if not exists public.competences_vertes (
  id          uuid primary key default gen_random_uuid(),
  ordre       int2 not null,
  competence  text not null,
  description text,
  niveau      text not null check (niveau in ('parfaite', 'extra')),
  created_at  timestamptz default now()
);
create index if not exists idx_competences_vertes_ordre on public.competences_vertes (ordre);

create table if not exists public.plan_action (
  id          uuid primary key default gen_random_uuid(),
  etape       int2 not null,
  titre       text,
  description text,
  created_at  timestamptz default now()
);
create index if not exists idx_plan_action_etape on public.plan_action (etape);

alter table public.competences_vertes enable row level security;
alter table public.plan_action enable row level security;

drop policy if exists "lecture publique" on public.competences_vertes;
drop policy if exists "lecture publique" on public.plan_action;

create policy "lecture publique" on public.competences_vertes for select using (true);
create policy "lecture publique" on public.plan_action for select using (true);
