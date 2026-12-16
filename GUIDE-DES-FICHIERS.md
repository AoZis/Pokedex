# Guide des fichiers du Pokédex

Ce document explique **à quoi sert chaque fichier**, comment ils travaillent ensemble, et **où modifier quoi**. Les fichiers de code contiennent aussi des commentaires (cherche les lignes qui commencent par `//`, `/*` ou `<!--`).

## 1. En une phrase

Un site web (HTML + CSS + JavaScript, sans serveur à toi) qui affiche les **151 premiers Pokémon** : une page d'accueil avec la liste, la recherche et le tri, et une page de détail pour chaque Pokémon. Toutes les données viennent de l'API publique **PokéAPI** (https://pokeapi.co) : le navigateur les demande directement sur Internet, il n'y a rien à installer ni de base de données.

## 2. Comment ça marche

```
index.html  ──charge──►  style.css, team.js, pokemon.js, search.js, team-ui.js
    │                         │
    │                         └─ pokemon.js demande la liste à PokéAPI et crée une carte par Pokémon
    │
    └─ clic sur une carte ─►  detail.html?id=25  ──charge──►  style.css, team.js, pokemon-detail.js
                                                                  │
                                                                  └─ demande le Pokémon n° 25 à PokéAPI
                                                                     et remplit la page (nom, image, types, statistiques...)
```

- Le **numéro du Pokémon voyage dans l'adresse** : `detail.html?id=25`. La page de détail le lit pour savoir quoi afficher.
- Les pages HTML sont presque vides : **ce sont les scripts qui fabriquent le contenu**.

### Organisation du dossier

```
Pokedex/
├── index.html              page d'accueil
├── detail.html             page de détail
├── style.css               apparence des deux pages
├── pokemon.js              accueil : liste, recherche et filtre par type
├── search.js               accueil : croix, menu de tri et ouverture de la roue des types
├── team.js                 équipe et comptes : données (accueil et détail)
├── team-ui.js              accueil : panneau « Mon équipe » et formulaire de compte
├── pokemon-detail.js       détail : contenu de la page et bouton « Ajouter à mon équipe »
├── GUIDE-DES-FICHIERS.md   ce document
├── README.md               présentation du projet
├── assets/                 les 11 icônes .svg (uniquement)
└── .vscode/launch.json     réglage de VS Code
```

## 3. Les fichiers un par un

### À la racine du projet

| Fichier | Rôle |
|---|---|
| `README.md` | Présentation du projet : étudiant BTS SIO SLAM 1ʳᵉ année, projet fait par passion pour Pokémon et aidé d'une vidéo « How to become a developer ». |
| `GUIDE-DES-FICHIERS.md` | Ce document. |
| `.vscode/launch.json` | Réglage de VS Code : le bouton « Run » ouvre le navigateur intégré sur `http://localhost:8080`. Ne change rien au site lui-même. |

### Les pages (racine du projet)

| Fichier | Rôle | Script associé |
|---|---|---|
| `index.html` | **Page d'accueil** : logo, barre de recherche, bouton « Mon équipe », bouton de type (roue des 18 types), bouton de tri (Numéro / Nom), zone vide où les cartes sont ajoutées, message « Pokémon non trouvé », panneau « Mon équipe » (emplacements + compte, caché au départ). | `team.js`, `pokemon.js`, `search.js`, `team-ui.js` |
| `detail.html` | **Page de détail** : bouton retour, nom et numéro, image avec flèches précédent / suivant, types, **bouton « Ajouter à mon équipe »**, poids, taille, capacités, description, statistiques. | `team.js`, `pokemon-detail.js` |

### Les scripts (racine du projet)

| Fichier | Rôle |
|---|---|
| `pokemon.js` | **Accueil : liste et recherche.** Demande la liste des 151 Pokémon, crée une carte par Pokémon, filtre selon ce qu'on tape (par début du numéro ou du nom, selon le choix du tri), affiche « Pokémon non trouvé » si besoin, ouvre la page de détail au clic. **Filtre par type :** contient la liste `TYPES` (les 18 types avec nom français et couleur), crée les boutons de la roue et, au clic sur un type, demande à l'API la liste des Pokémon de ce type (`/type/<nom>`, une seule fois par type) puis réaffiche la liste. |
| `search.js` | **Accueil : petits effets de l'interface.** Affiche la croix « × » quand le champ n'est pas vide, ouvre et ferme le menu « Trier par », ouvre et ferme la roue des types (bouton, clic sur le fond sombre, touche Échap). Il ne filtre rien lui-même. |
| `pokemon-detail.js` | **Détail : tout le contenu.** Lit le numéro dans l'adresse, appelle l'API, remplit la page, colore la page selon le **type principal** du Pokémon (tableau `typeColors`), gère les flèches précédent / suivant, gère le bouton « Ajouter à mon équipe » (fonction `setupTeamButton`). |
| `team.js` | **Équipe et comptes (les données).** Objet `Team` utilisé par les autres fichiers : `Team.get()`, `Team.add(id, nom)`, `Team.remove(id)`, `Team.has(id)`, `Team.register(...)`, `Team.login(...)`, `Team.logout()`. Garde l'équipe (6 maximum, sans doublon) et les comptes dans le navigateur (`localStorage`). Le mot de passe n'est jamais enregistré tel quel : seulement son empreinte (PBKDF2 + sel). Ne dessine rien. |
| `team-ui.js` | **Accueil : panneau « Mon équipe ».** Ouvre / ferme le panneau, dessine les 6 emplacements (clic = ouvre la fiche, croix = retire), gère le formulaire « Connexion / Créer un compte » et « Se déconnecter ». |

### L'apparence (racine du projet)

| Fichier | Rôle |
|---|---|
| `style.css` | **Toute l'apparence des deux pages.** En haut : les variables (le rouge `--identity-primary`, les gris, les tailles de texte, les ombres). Puis l'accueil (fond rouge, recherche, menu de tri, cartes), puis la page de détail (carte blanche, statistiques), puis quelques ajustements. |

### Les icônes (dossier `assets/`, fichiers `.svg`)

| Fichier | Où il sert |
|---|---|
| `pokeball.svg` | Logo de l'accueil. |
| `search.svg` | Loupe dans le champ de recherche. |
| `cross.svg` | Croix qui vide la recherche. |
| `sorting.svg` | Bouton du menu de tri. |
| `types.svg` | Bouton de la roue des types (six pastilles en cercle). |
| `back-to-home.svg` | Flèche de retour sur la page de détail. |
| `chevron_left.svg`, `chevron_right.svg` | Flèches Pokémon précédent / suivant. |
| `weight.svg`, `height.svg` | Icônes devant le poids et la taille. |
| `pokedex.svg` | Dessin décoratif en filigrane en haut à droite de la page de détail. |

Les **images des Pokémon** ne sont pas dans le dossier : elles sont chargées depuis GitHub (`raw.githubusercontent.com/pokeapi/sprites/...`), une image par numéro.

## 4. « Je veux changer... » : où aller

| Je veux... | Fichier et repère |
|---|---|
| Afficher plus ou moins de Pokémon | `MAX_POKEMON = 151` dans `pokemon.js` **et** dans `pokemon-detail.js` (il faut aussi la valeur `151` du test de la flèche droite) |
| Changer le rouge du site | `style.css`, `--identity-primary` |
| Changer la couleur d'un type (feu, eau...) | `pokemon-detail.js`, tableau `typeColors` |
| Changer la taille ou l'apparence des cartes | `style.css`, `.list-item` |
| Changer le texte du logo ou de la recherche | `index.html`, `<h1>Pokedex</h1>` et `placeholder="Chercher"` |
| Changer le titre de l'onglet | `<title>` de chaque page HTML |
| Changer la couleur ou le nom français d'un type dans la roue | `pokemon.js`, liste `TYPES` (et `typeColors` dans `pokemon-detail.js` pour la page de détail) |
| Changer la taille de la roue ou des boutons de type | `style.css`, `.type-wheel` (`--r` = rayon, `--btn` = taille d'un bouton) |
| Changer le nombre maximum de Pokémon dans l'équipe | `team.js`, `const MAX = 6` (et la grille de 3 colonnes de `.team-slots` dans `style.css`) |
| Changer les règles de l'identifiant ou du mot de passe | `team.js`, fonction `validate()` (et les textes d'aide dans les `placeholder` de `index.html`) |
| Changer l'apparence du panneau « Mon équipe » | `style.css`, section « ÉQUIPE ET COMPTE » (`.team-panel`, `.team-slot`, `.auth-*`) |
| Changer l'apparence du bouton « Ajouter à mon équipe » | `style.css`, section « ÉQUIPE (détail) » (`.team-add-btn`), en bas du fichier |
| Ajouter un choix de tri | `index.html` (bouton radio dans `.filter-wrap`) puis `handleSearch()` dans `pokemon.js` |
| Changer les noms abrégés des statistiques | `pokemon-detail.js`, `statNameMapping` |
| Changer l'aspect des colonnes Poids / Taille / Capacités | `style.css`, `.pokemon-detail-wrapper` (disposition) et `.pokemon-detail-move` (capacités) |
| Afficher la description en français | `pokemon-detail.js`, `getEnglishFlavorText` (remplacer `"en"` par `"fr"`) |

## 5. Lancer le site

1. Dans un terminal, depuis le dossier `Pokedex/` (celui qui contient `index.html`) : `python3 -m http.server 8080`
2. Ouvrir http://localhost:8080 (le même port que dans `.vscode/launch.json`).

Il faut une connexion Internet : la liste, les descriptions et les images viennent de PokéAPI.

**Comptes :** la création de compte et la connexion ont besoin du chiffrement du navigateur, disponible seulement en `https` ou sur `localhost`. Avec `python3 -m http.server` (adresse `localhost`) ça marche ; en ouvrant simplement le fichier `index.html` par double-clic, la création de compte peut être refusée (l'équipe sans compte marche quand même).

## 6. Organisation et corrections (16 décembre 2026)

**Organisation.** Les pages, les scripts et le CSS sont à la **racine** du projet ; seules les icônes `.svg` sont dans `assets/`. C'est ce que les chemins du code attendent (`./assets/pokeball.svg`, `href="style.css"`...). Avant, tout était rangé dans `assets/`, donc les icônes ne s'affichaient pas.

**Erreurs corrigées**

| Où | Problème | Correction |
|---|---|---|
| Rangement des fichiers | Icônes introuvables (chemins `./assets/` alors que les pages étaient dans `assets/`) | Pages, scripts et CSS déplacés à la racine |
| `search.js` | `"search-close-icon"` sans `#` : erreur dans la console au clic sur la croix | `"#search-close-icon"` |
| `search.js` | Le menu de tri s'ouvrait aussi en cliquant dans le champ de recherche ou sur la croix (le clic était écouté sur toute la zone de recherche) | Le clic n'est écouté que sur le bouton de tri (`.sort-wrapper`) |
| `detail.html` | Classe `lest-arrow` : la position de la flèche gauche n'était pas appliquée | `left-arrow` |
| `style.css` / pages HTML | Police Poppins demandée mais jamais chargée | Ajout du lien Google Fonts dans `index.html` et `detail.html` |
| `index.html` | Titre d'onglet « Document » | « Pokédex » |
| `index.html` | Classes `body2-fronts` et `body3-fronts` (faute de frappe) : le texte du menu de tri n'avait pas sa taille | `body2-fonts`, `body3-fonts` |
| `detail.html` | Classe `body3-front` (même faute) sur les badges de départ | `body3-fonts` |
| `pokemon-detail.js` | Classe des badges de type basée sur le nom du Pokémon | Nom du type (`type.name`) |
| `pokemon.js` | Nom écrit avec un `#` devant (`#bulbasaur`) | Nom seul (le numéro garde son `#`) |
| `style.css` | Règles `.pokemon-detail.move` jamais appliquées (le HTML utilise la classe `pokemon-detail-move`) | Sélecteurs renommés en `.pokemon-detail-move` : noms des capacités avec majuscule |
| `style.css` | Règle `.pokemon-detail-wrapper` laissée en commentaire : Poids, Taille et Capacités s'empilaient | Règle réactivée avec `flex-wrap` ; la description et les statistiques restent sur toute la largeur, en dessous ; plus de trait après la 3e colonne |

**Reste tel quel (à décider)**

1. La page de détail est en anglais (About, Weight, Height, Move, Base Stats) et la description vient en anglais ; l'accueil est en français.

## 7. Les commentaires dans le code

Chaque fichier de code commence par un **plan** (à quoi il sert, ce qu'il utilise, où modifier quoi), puis chaque bloc ou fonction importante est précédé d'une explication.

| Type de fichier | Forme d'un commentaire |
|---|---|
| `.js` | lignes qui commencent par `//` |
| `.css` | texte entre `/*` et `*/` (le plan en haut de `style.css` donne des mots à chercher avec Ctrl+F) |
| `.html` | texte entre `<!--` et `-->` |

Les commentaires « NOTE » qui signalaient une erreur ont été retirés après correction. Il reste une seule NOTE, dans `pokemon.js` : la fonction `fetchPokemonDataBeforeRedirect` ne garde pas les données reçues. Les commentaires sur la recherche (`search.js`) et sur les capacités (`style.css`) ont été mis à jour avec les corrections.

## 8. Historique des modifications

Le dépôt GitHub (AoZis/Pokedex) et ce dossier ont le même contenu.

| Date | Version (commit) | Contenu |
|---|---|---|
| avant le 16 déc. 2026 | `7040262` | Version d'origine, sans commentaires, tous les fichiers dans `assets/` |
| 16 déc. 2026 | `196d043` | Corrections (icônes, croix, menu de tri, flèche gauche, police, titre, fautes de classes), commentaires dans le code, ajout de ce guide, fichiers remontés à la racine |
| 16 déc. 2026 | `636e264` | Règles CSS des capacités appliquées (`.pokemon-detail-move`) et colonnes Poids / Taille / Capacités réactivées |
| 16 déc. 2026 | `e87f8b4` | **Filtre par type** : bouton + roue des 18 types à côté du tri, seuls les Pokémon du type choisi s'affichent (y compris ceux qui ont ce type en 2e type) ; nouvelle icône `assets/types.svg` |
| 16 déc. 2026 | (voir GitHub) | **Équipe et comptes** : bouton « Ajouter à mon équipe » sur la page de détail, panneau « Mon équipe » (6 maximum) sur l'accueil, équipe gardée dans le navigateur, comptes identifiant + mot de passe ; nouveaux fichiers `team.js` et `team-ui.js` |

Si une modification ne convient pas, on peut revenir à la version précédente : demande-le et indique le commit voulu.

## 9. L'équipe et les comptes : comment ça marche, et leurs limites

**Équipe.** Sur la page de détail d'un Pokémon, le bouton « Ajouter à mon équipe » l'ajoute (6 maximum, jamais deux fois le même) ; le même bouton devient « Retirer de mon équipe ». Sur l'accueil, le bouton « Mon équipe » ouvre le panneau avec les 6 emplacements ; la croix d'un emplacement retire le Pokémon, un clic sur l'emplacement ouvre sa fiche.

**Où sont les données ?** Dans le `localStorage` du navigateur, sous trois clés : `pokedex.users` (les comptes, chacun avec son identifiant, l'empreinte de son mot de passe, son sel et son équipe), `pokedex.session` (le compte connecté) et `pokedex.guestTeam` (l'équipe de quelqu'un qui n'est pas connecté). Pour les voir : outils de développement du navigateur → onglet « Application » → « Stockage local ».

**Compte.**
- Identifiant : 3 à 20 caractères (lettres, chiffres, `_`, `-`), sans tenir compte des majuscules. Mot de passe : 6 caractères minimum.
- À la **création** d'un compte, l'équipe qu'on avait sans être connecté est déplacée dans le compte.
- À la **connexion**, si le compte a une équipe vide, l'équipe qu'on avait sans être connecté est reprise ; sinon on retrouve l'équipe du compte.
- Après une **déconnexion**, on repart d'une équipe vide (celle du compte reste enregistrée).
- Le message d'erreur est le même si l'identifiant n'existe pas ou si le mot de passe est faux.

**Limites (à connaître).**
- Il n'y a **pas de serveur** : les comptes sont **dans le navigateur où ils ont été créés**. On ne retrouve pas son équipe sur un autre ordinateur ou un autre navigateur, ni après avoir vidé les données du navigateur.
- Un mot de passe oublié ne peut pas être récupéré (il n'est pas enregistré).
- Ce n'est pas une sécurité forte : quelqu'un qui utilise le même navigateur peut effacer ou modifier les données. Le chiffrement protège le mot de passe, pas l'équipe.
- Pour de vrais comptes accessibles partout, il faudrait un serveur et une base de données (par exemple Firebase ou Supabase, ou un serveur fait avec Node.js et une base SQL).
