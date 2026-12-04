# Fondation des données : musée + IA

Une seule base pour trois usages : le contenu du musée, l'assistant Nexi et le serveur MCP, et les
données du document Word d'Ayoub quand il arrivera.

| Fichier | Rôle |
|---|---|
| `src/data/*.ts` | Source de vérité. Le site les lit directement et marche hors ligne, sans Supabase. |
| `supabase/migrations/20261204000000_fondation.sql` | Schéma Supabase (tables, vues, RLS). |
| `supabase/seed.sql` | Les données du musée en `INSERT` (blocs de 100 lignes maximum). Généré. |
| `data/museum.json` | Les mêmes données en un fichier, avec les règles de l'IA. Lu par Nexi et le serveur MCP. Généré. |
| `scripts/export-data.ts` | Génère `seed.sql` et `museum.json` : `npm run data:export`. |
| `supabase/reference/` | Le modèle SQL et le prompt de nettoyage d'Ayoub, conservés tels quels. |

## Ce qu'Ayoub a envoyé, et ce qui manque

- Un prompt de nettoyage pour transformer un document Word en SQL classé par année.
- Un modèle de table `public.donnees` (titre, description, categorie, date_donnee, annee, created_at),
  un index sur `annee`, trois lignes d'exemple, deux requêtes par année et une lecture publique en RLS.
- **Le document Word lui-même n'a pas été transmis.** Les trois lignes « Exemple 1/2/3 » sont des
  exemples de format. Dès que le document arrive, on lui applique le prompt et on insère le résultat
  dans la même table (voir « Importer le document Word » plus bas).

## Comparaison des deux modèles

| Besoin | Modèle d'Ayoub | Données du musée | Fondation |
|---|---|---|---|
| Classer par année | `annee int4 not null` + index | `year` (2006–2046) | `annee` conservée, contrainte 2006–2046 |
| Titre, texte | `titre`, `description` | `title`, `summary` | `titre`, `description` |
| Catégorie | `categorie` (texte libre) | `tags[]` (6 valeurs) | `categorie` (1re étiquette) + `tags[]` |
| Date précise | `date_donnee date` | `month` (souvent inconnu) | `date_donnee` = 1er du mois si connu, sinon vide ; `mois` |
| Fait ou fiction | absent | `kind` : réel, projection, prospective | `nature` : `reel`, `projection`, `prospective` |
| Source | absente | id du registre ou URL | `source_id` → table `sources`, ou `source_url` |
| Projections | absent | `basis`, `scenario`, `range` | `fondement`, `scenario`, `borne_basse`, `borne_haute` |
| Fiction prospective | absent | `problem`, `solution` | `probleme`, `solution` |
| Salle, ère | absent | `roomId`, `era` | `salle_id`, `ere_id` (tables `salles`, `eres`) |
| Objets de vitrine | absent | 29 objets dans `rooms.ts` | table `objets` |
| Climat | absent | séries NASA, GIEC, WMO | tables `mesures_climat`, `scenarios_climat` |
| Année manquante | `NULL` demandé par le prompt | impossible (toujours datée) | table `donnees_a_verifier` (voir plus bas) |
| Sécurité | RLS, lecture publique | — | RLS lecture publique sur tout, écriture par clé service seulement |

Les deux modèles s'emboîtent : la table `public.donnees` de la fondation **garde toutes les colonnes
d'Ayoub, avec les mêmes noms et les mêmes types**. Ses requêtes et ses trois lignes d'exemple passent
sans modification (testé sur PostgreSQL 16). Les colonnes ajoutées sont facultatives.

### Une contradiction dans le prompt, et sa solution

Le prompt demande `annee int4 NOT NULL` **et** « si une année est manquante, mets NULL ». Les deux ne
peuvent pas tenir dans la même table. Les lignes sans année vont dans `public.donnees_a_verifier`, avec
la raison. Cette table n'est pas lisible publiquement : quelqu'un tranche, puis la ligne passe dans
`donnees`.

### Règles d'honnêteté appliquées par la base

- Un élément du musée (`origine = 'musee'`) de nature `reel` ou `projection` doit avoir une source.
- Une `projection` doit avoir un `fondement`.
- Une `prospective` doit avoir un `probleme` et une `solution`.
- Les lignes importées (`origine = 'import'`, valeur par défaut) ne sont pas bloquées par la règle de
  source, pour que le document Word puisse entrer tel quel ; elles restent `nature = 'reel'` par défaut
  et doivent être relues avant d'être affichées.

## Ce que la base contient aujourd'hui

- 79 données datées : 55 faits réels (2006–2026), 4 projections, 20 fictions prospectives.
- 6 salles, 29 objets, 5 ères, 17 sources dans le registre (et des URL directes pour les autres faits réels).
- 71 mesures climatiques :
  - température NASA GISTEMP, échantillon de 8 années, écart à 1951–1980 ;
  - trou d'ozone NASA Ozone Watch 2006–2026 : aire maximale du jour, aire moyenne, ozone minimal ;
  - niveau de la mer : 115,1 mm depuis 1993 (novembre 2026) ;
  - 3 scénarios GIEC AR6 pour 2041–2060, écart à 1850–1900.
- Vue `donnees_par_annee` : le classement par année demandé par Ayoub, séparé par nature.
- Vue `contexte_ia` : une ligne de texte par élément, avec une étiquette (Fait réel, Projection,
  Fiction prospective, Mesure). C'est ce que Nexi, le serveur MCP ou un LLM lisent.

## Ce que l'IA en fait

`data/museum.json` commence par les règles que l'IA doit suivre :

1. Répondre uniquement à partir du fichier ; sinon, dire « je ne sais pas ».
2. Citer la source d'un fait réel, le fondement d'une projection, et dire qu'une fiction est une fiction.
3. Ne jamais mélanger les deux références de température (1951–1980 et 1850–1900).
4. Dire que l'ozone est « en voie de guérison », pas « guéri ».
5. Aucune donnée personnelle, aucun conseil médical, juridique ou financier.

Le serveur MCP (partie 06) lira `data/museum.json` en local, ou Supabase si `SUPABASE_URL` est défini.

## Future Museum 2046 (dépôt d'Ayoub)

Le dépôt `ayoubbenabide0-debug/future-museum-2046` ne contient pas de dump : son backend lit une base
Supabase avec quatre tables. Le schéma est reconstitué dans
`supabase/reference/future-museum-2046-schema.sql` et branché sur la fondation par
`supabase/migrations/20261204010000_future_museum_compat.sql` :

| Table d'origine | Dans NEXUS 0646 |
|---|---|
| `eres` | `public.eres` (déjà créée, mêmes `annee_debut` / `annee_fin`) |
| `jalons` | vue `public.jalons` sur `public.donnees` (`annee`, `titre`, `description`, `categorie`) |
| `competences_vertes` | `public.competences_vertes` (`ordre`, `competence`, `description`, `niveau` : `parfaite` ou `extra`) |
| `plan_action` | `public.plan_action` (`etape`, `titre`, `description`) |

Les deux tables GreenSkill sont créées vides. **Aucune ligne n'est inventée** : pour importer les
données réelles, il faut un export SQL des quatre tables, ou `SUPABASE_URL` + `SUPABASE_ANON_KEY`.

## Mise en route

1. Créer un projet Supabase.
2. Dans l'éditeur SQL, exécuter `supabase/migrations/20261204000000_fondation.sql`, puis
   `supabase/seed.sql`. Avec la CLI : `supabase db reset`.
3. Vérifier : `select * from public.donnees_par_annee;`.

Après une modification dans `src/data/*.ts` : `npm run data:export`, puis relancer `seed.sql`. Les
`insert` utilisent `on conflict do nothing`, donc une ligne déjà présente n'est pas remplacée.

## Importer le document Word

1. Coller le contenu du Word dans le prompt de `supabase/reference/prompt-nettoyage-ayoub.md`.
2. Ne pas exécuter le `CREATE TABLE` produit : la table existe déjà. Garder seulement les `INSERT`.
3. Ajouter `origine` aux colonnes, avec la valeur `'word-ayoub'`, et une `nature` pour chaque ligne si
   elle est connue.
4. Les lignes de la liste « À vérifier » vont dans `public.donnees_a_verifier`.
5. Comparer avec le musée : `select annee, titre from public.donnees where origine = 'word-ayoub'
   order by annee;`, puis relier aux salles (`salle_id`) et aux sources ce qui doit apparaître sur le site.
