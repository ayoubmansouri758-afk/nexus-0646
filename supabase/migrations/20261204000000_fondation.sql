-- NEXUS 0646 : fondation des données du musée et de l'IA (Supabase / PostgreSQL).
--
-- Une seule source de vérité pour trois usages :
--   1. le contenu du musée (frise, salles, objets, climat) ;
--   2. l'assistant Nexi et le serveur MCP (vue contexte_ia) ;
--   3. les données à venir du document Word d'Ayoub (même table public.donnees).
--
-- public.donnees garde exactement les colonnes du modèle d'Ayoub
-- (titre, description, categorie, date_donnee, annee, created_at) : ses requêtes et son prompt
-- de nettoyage restent valables. Les colonnes ajoutées sont toutes facultatives, sauf "nature",
-- qui vaut 'reel' par défaut.
--
-- Écriture : uniquement avec la clé service (scripts, migrations). Lecture : publique (RLS).
-- Aucune donnée personnelle n'est stockée.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- sources
create table if not exists public.sources (
  id        text primary key,
  libelle   text not null,
  url       text not null check (url like 'https://%'),
  consulte  text not null          -- 'AAAA-MM'
);

-- ---------------------------------------------------------------- ères et salles
create table if not exists public.eres (
  id            text primary key,  -- origines | reseaux | resilience | solutions | horizon
  libelle       text not null,
  annee_debut   int4 not null,
  annee_fin     int4 not null,
  ambiance      text not null,
  palette       jsonb not null,    -- thème sombre
  palette_jour  jsonb not null,    -- thème clair
  check (annee_debut <= annee_fin)
);

create table if not exists public.salles (
  id            text primary key,  -- origines | reseaux | resilience | anniversaire | solutions | horizon
  nom           text not null,
  annee_debut   int4 not null,
  annee_fin     int4 not null,
  promesse      text not null,
  texte         text not null,
  script_visite text not null,
  accessibilite text[] not null default '{}',
  prospective   boolean not null default false,
  ordre         int2 not null
);

create table if not exists public.objets (
  id          text primary key,
  salle_id    text not null references public.salles(id) on delete cascade,
  nom         text not null,
  description text not null,
  matiere     text not null check (matiere in ('brass','glass','paper','crt','hologram')),
  ordre       int2 not null
);
create index if not exists idx_objets_salle on public.objets (salle_id);

-- ---------------------------------------------------------------- données datées (modèle Ayoub, étendu)
create table if not exists public.donnees (
  id           uuid primary key default gen_random_uuid(),
  titre        text not null,
  description  text,
  categorie    text,
  date_donnee  date,
  annee        int4 not null,
  created_at   timestamptz default now(),
  -- extensions NEXUS 0646 (toutes facultatives)
  slug         text unique,                       -- identifiant stable : 'higgs-2012'
  nature       text not null default 'reel' check (nature in ('reel','projection','prospective')),
  mois         int2 check (mois between 1 and 12),
  ere_id       text references public.eres(id),
  salle_id     text references public.salles(id),
  tags         text[] not null default '{}',
  source_id    text references public.sources(id),
  source_url   text check (source_url is null or source_url like 'https://%'),
  fondement    text,                              -- projections : scénario, évaluation, cible légale
  scenario     text check (scenario is null or scenario in ('ssp126','ssp245','ssp585')),
  borne_basse  numeric,
  borne_haute  numeric,
  probleme     text,                              -- fiction prospective : le constat
  solution     text,                              -- fiction prospective : une réponse possible
  figure       jsonb,                             -- instrument dessiné sur la plaque
  origine      text not null default 'import',    -- 'musee' (seed) | 'import' (Word d'Ayoub, autres)
  -- règles d'honnêteté : un fait réel ou une projection a une source, une fiction n'en prétend pas
  check (annee between 2006 and 2046),
  check (nature = 'prospective' or source_id is not null or source_url is not null or origine <> 'musee'),
  check (nature <> 'projection' or fondement is not null),
  check (nature <> 'prospective' or (probleme is not null and solution is not null))
);
create index if not exists idx_donnees_annee on public.donnees (annee);
create index if not exists idx_donnees_salle on public.donnees (salle_id);
create index if not exists idx_donnees_nature on public.donnees (nature);

-- Lignes du document Word dont l'année est absente ou ambiguë : elles attendent une décision humaine
-- (le prompt d'Ayoub demande NULL pour une année manquante, mais donnees.annee est NOT NULL).
create table if not exists public.donnees_a_verifier (
  id          uuid primary key default gen_random_uuid(),
  titre       text not null,
  description text,
  categorie   text,
  annee       int4,
  raison      text not null,
  origine     text not null default 'word-ayoub',
  created_at  timestamptz default now()
);

-- ---------------------------------------------------------------- climat
create table if not exists public.mesures_climat (
  serie      text not null check (serie in ('temperature','ozone-area','ozone-mean','ozone-min','sea-level')),
  annee      int4 not null,
  valeur     numeric not null,
  unite      text not null,
  reference  text not null,                       -- 'moyenne 1951–1980', 'aire sous 220 DU'...
  nature     text not null default 'observe' check (nature in ('observe','projection')),
  source_id  text not null references public.sources(id),
  primary key (serie, annee)
);

create table if not exists public.scenarios_climat (
  id          text primary key,                   -- ssp126 | ssp245 | ssp585
  code        text not null,
  nom         text not null,
  periode     text not null default '2041–2060',
  reference   text not null default '1850–1900',
  meilleure   numeric not null,
  basse       numeric not null,
  haute       numeric not null,
  source_id   text not null references public.sources(id)
);

-- ---------------------------------------------------------------- vues
-- Classement par année (demandé dans le prompt d'Ayoub), séparé par nature.
create or replace view public.donnees_par_annee with (security_invoker = true) as
select annee,
       count(*)                                         as total,
       count(*) filter (where nature = 'reel')          as reels,
       count(*) filter (where nature = 'projection')    as projections,
       count(*) filter (where nature = 'prospective')   as prospectives
from public.donnees
group by annee
order by annee;

-- Une ligne par élément du musée, en texte prêt pour l'IA (Nexi, MCP, recherche).
-- Le champ "etiquette" dit toujours ce que l'IA peut affirmer : fait réel, projection ou fiction.
create or replace view public.contexte_ia with (security_invoker = true) as
select 'donnee'::text                                  as type,
       d.slug                                          as id,
       d.annee,
       d.salle_id,
       case d.nature when 'reel' then 'Fait réel' when 'projection' then 'Projection' else 'Fiction prospective' end as etiquette,
       d.titre,
       concat_ws(' ', d.description,
                 case when d.probleme is not null then 'Constat : ' || d.probleme end,
                 case when d.solution is not null then 'Réponse possible : ' || d.solution end,
                 case when d.fondement is not null then 'Fondement : ' || d.fondement end) as contenu,
       coalesce(s.url, d.source_url)                   as source_url,
       s.libelle                                       as source_libelle
from public.donnees d
left join public.sources s on s.id = d.source_id
union all
select 'objet', o.id, sa.annee_debut, o.salle_id,
       case when sa.prospective then 'Fiction prospective' else 'Objet du musée' end,
       o.nom, o.description, null, null
from public.objets o join public.salles sa on sa.id = o.salle_id
union all
select 'salle', sa.id, sa.annee_debut, sa.id,
       case when sa.prospective then 'Fiction prospective' else 'Salle' end,
       sa.nom, concat_ws(' ', sa.promesse, sa.texte), null, null
from public.salles sa
union all
select 'mesure', m.serie || '-' || m.annee, m.annee, null,
       case m.nature when 'observe' then 'Mesure' else 'Projection' end,
       m.serie, m.valeur || ' ' || m.unite || ' (' || m.reference || ')', s.url, s.libelle
from public.mesures_climat m join public.sources s on s.id = m.source_id;

-- ---------------------------------------------------------------- sécurité : lecture publique seule
do $$
declare t text;
begin
  foreach t in array array['sources','eres','salles','objets','donnees','mesures_climat','scenarios_climat'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "lecture publique" on public.%I', t);
    execute format('create policy "lecture publique" on public.%I for select using (true)', t);
  end loop;
end $$;
-- donnees_a_verifier : RLS sans politique de lecture, donc invisible pour le public.
alter table public.donnees_a_verifier enable row level security;
