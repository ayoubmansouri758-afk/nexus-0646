-- Modèle reçu d'Ayoub Ben Aida le 4 décembre 2026 (01:58), conservé tel quel.
-- Le prompt de nettoyage qui l'accompagne est dans prompt-nettoyage-ayoub.md.
-- Les trois lignes "Exemple" sont des exemples de format : le document Word source n'a pas encore été transmis.

-- 1) Créer la table
create table public.donnees (
  id          uuid primary key default gen_random_uuid(),
  titre       text not null,
  description text,
  categorie   text,
  date_donnee date,
  annee       int4 not null,
  created_at  timestamptz default now()
);

-- 2) Index pour classer/filtrer vite par année
create index idx_donnees_annee on public.donnees (annee);

-- 3) Insérer des données
insert into public.donnees (titre, description, categorie, date_donnee, annee) values
('Exemple 1', 'Description 1', 'Catégorie A', '2021-03-15', 2021),
('Exemple 2', 'Description 2', 'Catégorie B', '2022-06-01', 2022),
('Exemple 3', 'L''apostrophe se double ainsi', 'Catégorie A', '2023-09-20', 2023);

-- 4) Afficher les données classées par année
select * from public.donnees order by annee desc, date_donnee;

-- 5) Compter par année
select annee, count(*) as total
from public.donnees
group by annee
order by annee;

-- 6) Activer la sécurité (RLS) + lecture publique
alter table public.donnees enable row level security;

create policy "lecture publique"
on public.donnees for select
using (true);
