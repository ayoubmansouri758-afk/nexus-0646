# NEXUS 0646 — serveur MCP

## 1. Ce que c'est / What it is

**Français.** Le serveur MCP du musée NEXUS 0646 expose les données du musée — la ligne du temps 2006–2046, le climat, les six salles et les cinq défis — à un client compatible Model Context Protocol (Claude Desktop, Claude Code, ou tout client HTTP). Il porte le défi « IA qu'à demander » (Cyberg) : six outils lisibles, dont deux actions confirmées qui peuvent faire bouger le site public quand celui-ci est connecté. Le site fonctionne sans lui ; le serveur est un livrable autonome, installable et testable séparément.

**English.** The NEXUS 0646 MCP server exposes the museum's data — the 2006–2046 timeline, climate metrics, six rooms and five challenges — to any Model Context Protocol client (Claude Desktop, Claude Code, or any HTTP client). It is the “IA qu'à demander” (Cyberg) deliverable: six legible tools, including two confirmed actions that can move the public site when it is connected. The site works without it; the server is an independent, installable and testable package.

## 2. Outils

| Nom | Type | Ce qu'il fait | Exemple d'entrée |
|---|---|---|---|
| `search_timeline` | lecture | Cherche dans la ligne du temps 2006–2046 par texte, année, époque ou nature. Retourne au plus 5 entrées avec leur source. | `{"query":"accord de paris","limit":3}` |
| `get_climate_metric` | lecture | Lit une mesure : température mondiale, aire du trou d'ozone ou niveau des mers. Les années futures en température exigent un scénario et sont étiquetées « projection ». | `{"metric":"temperature","year":2046,"scenario":"ssp245"}` |
| `get_room` | lecture | Décrit une salle par identifiant ou par année : époque, objets, notes d'accessibilité. | `{"year":2015}` |
| `explain_challenge` | lecture | Explique un des cinq défis : brief officiel, ce que l'équipe a construit, comment l'essayer. | `{"id":"cyber-escape"}` |
| `set_era` | **action** | Change l'époque du site connecté. Exige `confirm: true` ; échoue honnêtement si aucun site n'écoute. | `{"era":"horizon","confirm":true}` |
| `open_exhibit` | **action** | Ouvre une exposition sur le site connecté : climat, Casse-site, Cyber Escape, GreenSkill, TELEVORA ou Nexi. Exige `confirm: true`. | `{"exhibit":"climate","confirm":true}` |

Chaque outil a un schéma Zod, une description qui dit **quand** l'utiliser, et une sortie stable. Les lectures sont annotées `readOnlyHint: true` ; les actions sont explicitement marquées `ACTION` et ne modifient rien sans confirmation. Les erreurs sont actionnables :

```json
{ "error": "scenario_required", "message": "Pour une année future, précisez un scénario : ssp126, ssp245 ou ssp585." }
```

## 3. Installer

Node.js 22 ou plus récent.

```bash
cd mcp-server
npm install
npm run build
```

`npm run build` recopie d'abord `../data/museum.json` vers `mcp-server/data/museum.json` (via `npm run sync:data`), puis compile TypeScript dans `dist/`. Pour vérifier que la copie n'a pas dérivé :

```bash
npm run sync:data:check
```

## 4. Lancer en stdio

```bash
npm start
# ou : node dist/index.js
```

Configuration Claude Desktop (`claude_desktop_config.json`) — remplacez le chemin par le chemin absolu de votre copie :

```json
{
  "mcpServers": {
    "nexus-0646": {
      "command": "node",
      "args": ["C:/absolute/path/to/nexus-0646/mcp-server/dist/index.js"]
    }
  }
}
```

En stdio, les outils de lecture fonctionnent seuls. `set_era` et `open_exhibit` répondent `ok: false` avec « Aucun site connecté » : le canal SSE du site vit dans le processus HTTP séparé. Pour la démonstration où le musée bouge, utilisez le transport HTTP ci-dessous et connectez le client MCP au même serveur que le site.

## 5. Lancer en HTTP

Générez un jeton, puis démarrez le serveur :

```bash
openssl rand -hex 32
# Windows PowerShell : -join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Maximum 256) })
npm run start:http -- --token=<le-jeton>
```

Variables d'environnement (voir `.env.example`) :

| Variable | Défaut | Rôle |
|---|---|---|
| `MCP_TOKEN` | — (obligatoire) | Jeton Bearer attendu sur `POST /mcp`. Jamais journalisé. |
| `MCP_PORT` | `8787` | Port d'écoute. |
| `HOST` | `127.0.0.1` | Interface d'écoute. Utilisez `0.0.0.0` en déploiement. |
| `MCP_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Origines navigateur autorisées, séparées par des virgules. |
| `NEXUS_DATA_FILE` | `../data/museum.json` | Chemin facultatif vers une autre copie des données. |
| `GROQ_API_KEY` | — (facultatif) | Active `POST /api/nex`, la réponse directe de Nexi. Sans clé, la route répond `503` et le site garde sa réponse scriptée. |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | Modèle Groq utilisé par `/api/nex`. |

Points d'entrée :

- `POST /mcp` — JSON-RPC Streamable HTTP. Requiert `Authorization: Bearer <MCP_TOKEN>`.
- `GET /health` — `{ "ok": true, "tools": 6 }`.
- `GET /events` — flux SSE **en lecture seule** pour le site public. Aucun secret navigateur : il ne reçoit que les événements `ready`, `set_era` et `open_exhibit`, et n'accepte aucune commande.
- `POST /api/nex` — réponse directe de Nexi (`{ messages, context }` → `{ reply }`). Publique, sans jeton, limitée à 12 questions/minute par adresse IP, validée et en lecture seule. Sans `GROQ_API_KEY`, elle répond `503 live_disabled` ; en cas d'échec amont, `502`, et le site revient à sa réponse scriptée.

Exemple de question directe :

```bash
curl -s http://127.0.0.1:8787/api/nex \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"visitor","text":"Qui es-tu ?"}]}'
```

Exemple de lecture HTTP (le transport est sans session, un `tools/list` direct suffit) :

```bash
curl -s http://127.0.0.1:8787/mcp \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

Pour Claude Code, pointez le client HTTP vers le même serveur que le site :

```bash
claude mcp add --transport http nexus-0646 http://127.0.0.1:8787/mcp \
  --header "Authorization: Bearer $MCP_TOKEN"
```

## 6. Connecter le site

Le site lit `VITE_MCP_URL` (défaut : `http://127.0.0.1:8787`). Dans le musée :

1. ouvrez Nexi (le cartouche en bas à droite) ;
2. activez **Connexion MCP (démo)** ;
3. le site ouvre `GET /events` et affiche un toast quand un outil agit.

Nexi peut aussi lire `POST ${VITE_MCP_URL}/api/nex` quand vous cochez **Réponses directes** : c'est un appel optionnel, jamais l'état par défaut. Sans serveur ou sans `GROQ_API_KEY`, le site garde sa réponse scriptée.

Quand `set_era` ou `open_exhibit` réussit, le serveur diffuse l'événement à tous les sites connectés ; le musée change d'époque ou ouvre l'exposition et affiche « Nexi a changé d'époque via MCP. » Si le flux tombe, le site désactive la case et continue sans MCP. Le canal ne transporte aucune donnée personnelle.

## 7. Sécurité

- **Authentification** : `Authorization: Bearer <token>` sur `POST /mcp`, comparaison à temps constant après hachage SHA-256.
- **Limite de débit** : 60 requêtes/minute/jeton sur `/mcp`, et 12 questions/minute par adresse IP sur `/api/nex`, réponse `429` avec `Retry-After`.
- **Taille du corps** : 64 Ko maximum, réponse `413`.
- **Origines** : liste d'autorisation pour `/mcp`, `/events` et `/api/nex`. Pas de `Access-Control-Allow-Origin: *`, pas de credentials. Les clients sans en-tête `Origin` (curl, Claude) restent acceptés.
- **Réponses directes** : `/api/nex` ne reçoit que des rôles `visitor`/`nexi`, refuse tout message `system`, borne l'historique et le contexte, et n'expose aucun outil d'action.
- **Validation** : schémas Zod sur chaque entrée, champs inconnus rejetés, chaînes et tableaux bornés.
- **Actions** : `confirm: true` obligatoire ; succès uniquement si un site est réellement connecté, sinon `ok: false` avec la raison.
- **Journalisation** : uniquement sur stderr, métadonnées structurées, jetons et messages visiteurs caviardés. Aucun secret dans les logs.
- **Périmètre** : aucun shell, aucun accès au système de fichiers, aucun fetch arbitraire depuis une entrée d'outil. Le serveur est une API de musée, pas un agent généraliste.
- **Données** : aucune donnée personnelle, aucun conseil médical, juridique ou financier. Les projections sont étiquetées et leur référence est toujours donnée.

## 8. Sources de données

Les données viennent du site, pas d'une base externe :

1. `src/data/*.ts` est la source canonique.
2. À la racine du dépôt, `npm run data:export` régénère `data/museum.json` (et `supabase/seed.sql`).
3. Dans `mcp-server/`, `npm run sync:data` copie ce JSON dans `mcp-server/data/museum.json`.

Le serveur ne modifie jamais ces fichiers. Les mesures citent leur source :

- températures observées : NASA GISTEMP v4, écart à la moyenne 1951–1980 ;
- projections : GIEC AR6 WG1, moyenne 2041–2060, écart à 1850–1900 (les deux références ne sont jamais mélangées) ;
- ozone : NASA Ozone Watch, aire maximale annuelle du trou antarctique ;
- niveau des mers : NASA, altimétrie satellite depuis 1993.

## 9. Tests

```bash
npm test
```

42 tests couvrent les schémas, les sorties documentées, les années hors bornes, les erreurs honnêtes, la confirmation des actions, l'inscription MCP réelle (via `InMemoryTransport`), l'authentification, le CORS, la limite de débit, le plafond de corps et le flux SSE. Le build TypeScript sert aussi de vérification de types :

```bash
npm run build
```

## 10. Licence

MIT. Voir `LICENSE` à la racine du dépôt. Les icônes et les objets 3D sont des créations originales du projet ; les données scientifiques restent sous leurs licences respectives (NASA, GIEC, NASA Ozone Watch), citées dans chaque sortie.

---

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| `Museum data not found` | La copie MCP manque. | `npm run sync:data` |
| `401 unauthorized` | Jeton absent ou différent. | Vérifiez `MCP_TOKEN` et l'en-tête `Authorization`. |
| `403 origin_not_allowed` | L'origine du site n'est pas dans la liste. | Ajoutez-la à `MCP_ALLOWED_ORIGINS`. |
| `ok: false — Aucun site connecté` | Le musée n'a pas activé la connexion MCP, ou le client MCP parle à un autre processus. | Ouvrez Nexi et activez la case ; en démo, connectez le client au serveur HTTP qui porte `/events`. |
| `429 rate_limited` | Plus de 60 requêtes/minute avec le même jeton. | Attendez `Retry-After` secondes. |
