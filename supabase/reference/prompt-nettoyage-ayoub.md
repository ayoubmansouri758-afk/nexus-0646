# Prompt de nettoyage (Ayoub Ben Aida, 4 décembre 2026, 01:58)

Conservé tel quel. À utiliser avec le document Word quand il sera disponible ; la sortie doit ensuite
être fusionnée dans `public.donnees` selon `docs/DATA-FOUNDATION.md`.

---

Tu es un expert PostgreSQL / Supabase et en nettoyage de données.

CONTEXTE
Je te donne le contenu d'un document Word contenant beaucoup de données
([décris : ex. des événements, des étudiants, des ventes, des documents...]).
Chaque donnée est liée à une année. Je veux la classer par année dans une
base Supabase (PostgreSQL).

TÂCHE
1. Analyse les données et identifie les champs (colonnes) pertinents.
2. Détecte l'année de chaque donnée (dans une date, un titre ou un en-tête
   de section comme "2021", "Année 2022", etc.).
3. Génère le code SQL complet :
   a) CREATE TABLE avec des types adaptés (uuid, text, int4, date,
      timestamptz, jsonb...) et une colonne annee int4 NOT NULL
   b) un index sur la colonne annee
   c) les INSERT INTO pour TOUTES les données (pas d'exemples partiels)
   d) une vue ou des requêtes SELECT pour afficher les données par année
      (GROUP BY annee, ORDER BY annee)

RÈGLES
- Une seule table avec une colonne annee (pas une table par année),
  sauf si je le demande.
- Échappe correctement les apostrophes (' devient '').
- Si une année est manquante, mets NULL et signale-le-moi à la fin.
- Si une donnée est ambiguë, ne l'invente pas : liste-la dans une section
  "À vérifier".
- Découpe en plusieurs blocs INSERT de 100 lignes maximum.
- Ne résume pas, ne coupe pas la sortie : donne tout le code.
- Réponds uniquement avec le SQL, puis la liste "À vérifier".

FORMAT DE SORTIE
1. Le CREATE TABLE
2. Les INSERT
3. Les requêtes de classement par année
4. La liste "À vérifier"

VOICI LES DONNÉES :
[colle ici le contenu du Word]
