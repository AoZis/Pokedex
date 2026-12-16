// =====================================================================
// team.js : ÉQUIPE DE POKÉMON et COMPTES (partagé par index.html et detail.html)
// =====================================================================
// Ce fichier ne dessine rien : il garde en mémoire l'équipe (6 Pokémon maximum, sans doublon)
// et gère les comptes (identifiant + mot de passe). Il est utilisé par :
//   • pokemon-detail.js : bouton « Ajouter à mon équipe » de la page de détail ;
//   • team-ui.js        : panneau « Mon équipe » de la page d'accueil.
// À utiliser depuis les autres fichiers avec l'objet « Team » :
//   Team.get()  Team.has(id)  Team.add(id, nom)  Team.remove(id)
//   Team.currentUser()  Team.register(id, mdp)  Team.login(id, mdp)  Team.logout()
//
// OÙ SONT LES DONNÉES ? Dans le NAVIGATEUR de la personne (localStorage), sous 3 clés :
//   pokedex.users      tous les comptes créés dans ce navigateur (identifiant, mot de passe chiffré, équipe)
//   pokedex.session    le compte actuellement connecté (vide = personne)
//   pokedex.guestTeam  l'équipe de quelqu'un qui n'est pas connecté
// IMPORTANT : le site n'a pas de serveur. Les comptes existent donc seulement dans le navigateur où ils ont
// été créés : on ne retrouve pas son compte sur un autre ordinateur, ni après avoir vidé les données du navigateur.
// Le mot de passe n'est jamais enregistré tel quel : on garde son empreinte (PBKDF2 + sel aléatoire).
// Pour de vrais comptes accessibles partout, il faudrait un serveur (voir GUIDE-DES-FICHIERS.md).
// =====================================================================

const Team = (() => {
    // Nombre maximum de Pokémon dans l'équipe, et plus grand numéro de Pokémon accepté (comme MAX_POKEMON).
    const MAX = 6;
    const MAX_ID = 151;

    // Noms des clés dans le localStorage (voir plus haut).
    const KEY_USERS = "pokedex.users";
    const KEY_SESSION = "pokedex.session";
    const KEY_GUEST = "pokedex.guestTeam";

    // Nombre de tours du calcul de l'empreinte du mot de passe : plus il est grand, plus c'est difficile à deviner.
    // On le garde dans chaque compte, pour pouvoir l'augmenter plus tard sans casser les comptes existants.
    const ITERATIONS = 150000;

    // Message d'erreur unique pour la connexion : on ne dit pas si c'est l'identifiant ou le mot de passe qui est faux.
    const BAD_LOGIN = "Identifiant ou mot de passe incorrect.";

    // ---------------------------------------------------------------
    // 1. LECTURE / ÉCRITURE dans le navigateur
    // ---------------------------------------------------------------
    // Copie en mémoire : sert de secours si le navigateur refuse le localStorage (navigation privée stricte, etc.).
    // Dans ce cas l'équipe marche jusqu'à la fermeture de l'onglet seulement.
    const memory = {};

    // Lit une clé. Renvoie « fallback » si elle n'existe pas ou si son contenu est abîmé.
    function read(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (error) {
            return key in memory ? memory[key] : fallback;
        }
    }

    // Écrit une clé (texte JSON). Renvoie false si le navigateur refuse.
    function write(key, value) {
        memory[key] = value;
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            return false;
        }
    }

    // Nettoie une équipe lue dans le navigateur : ne garde que des {id, name} valides, sans doublon, 6 au maximum.
    // (Protège le site si quelqu'un modifie à la main les données du navigateur.)
    function cleanTeam(list) {
        const result = [];
        if (!Array.isArray(list)) return result;
        for (const item of list) {
            if (!item || !Number.isInteger(item.id) || item.id < 1 || item.id > MAX_ID) continue;
            if (result.some((p) => p.id === item.id)) continue;
            result.push({ id: item.id, name: String(item.name || "").slice(0, 40) });
            if (result.length === MAX) break;
        }
        return result;
    }

    // Tous les comptes : { "u:nathan": { name, salt, iterations, hash, team }, ... }.
    // La clé commence par « u: » pour éviter les noms spéciaux de JavaScript (comme __proto__).
    function users() {
        const all = read(KEY_USERS, {});
        return all && typeof all === "object" && !Array.isArray(all) ? all : {};
    }

    // Prévient les autres fichiers (team-ui.js...) que l'équipe ou la connexion a changé.
    function notify() {
        document.dispatchEvent(new CustomEvent("team-changed"));
    }

    // Si l'équipe change dans un AUTRE onglet du même navigateur, on prévient aussi cette page.
    window.addEventListener("storage", notify);

    // ---------------------------------------------------------------
    // 2. COMPTE CONNECTÉ
    // ---------------------------------------------------------------
    // Clé interne du compte connecté (ex. "u:nathan"), ou null si personne n'est connecté.
    function currentKey() {
        const key = read(KEY_SESSION, null);
        return key && users()[key] ? key : null;
    }

    // Identifiant affiché du compte connecté (avec ses majuscules d'origine), ou null.
    function currentUser() {
        const key = currentKey();
        return key ? users()[key].name : null;
    }

    // ---------------------------------------------------------------
    // 3. ÉQUIPE : lire, ajouter, retirer
    // ---------------------------------------------------------------
    // Équipe actuelle : celle du compte connecté, sinon celle de l'invité. Liste de {id, name}.
    function get() {
        const key = currentKey();
        return cleanTeam(key ? users()[key].team : read(KEY_GUEST, []));
    }

    // Enregistre l'équipe au bon endroit (compte connecté ou invité), puis prévient les autres fichiers.
    function save(team) {
        const key = currentKey();
        if (key) {
            const all = users();
            all[key].team = team;
            write(KEY_USERS, all);
        } else {
            write(KEY_GUEST, team);
        }
        notify();
    }

    // Ce Pokémon est-il déjà dans l'équipe ?
    function has(id) {
        return get().some((p) => p.id === id);
    }

    // Ajoute un Pokémon. Renvoie {ok: true} ou {ok: false, reason: "full" | "duplicate" | "invalid"}.
    function add(id, name) {
        if (!Number.isInteger(id) || id < 1 || id > MAX_ID) return { ok: false, reason: "invalid" };
        const team = get();
        if (team.some((p) => p.id === id)) return { ok: false, reason: "duplicate" };
        if (team.length >= MAX) return { ok: false, reason: "full" };
        team.push({ id, name: String(name || "") });
        save(team);
        return { ok: true };
    }

    // Retire un Pokémon de l'équipe.
    function remove(id) {
        save(get().filter((p) => p.id !== id));
    }

    // ---------------------------------------------------------------
    // 4. COMPTES : mot de passe, création, connexion, déconnexion
    // ---------------------------------------------------------------
    // Les comptes ont besoin de la fonction de chiffrement du navigateur (crypto.subtle), disponible seulement
    // en https ou sur localhost (donc avec « python3 -m http.server », mais pas avec un simple double-clic sur le fichier).
    function accountsAvailable() {
        return Boolean(window.crypto && window.crypto.subtle);
    }

    // Texte → octets, et octets ↔ texte base64 (pour ranger sel et empreinte dans le localStorage).
    function toBase64(bytes) {
        return btoa(String.fromCharCode(...new Uint8Array(bytes)));
    }
    function fromBase64(text) {
        return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
    }

    // Calcule l'EMPREINTE du mot de passe (PBKDF2, SHA-256) à partir du mot de passe et d'un sel aléatoire.
    // Le même mot de passe avec le même sel donne toujours la même empreinte ; impossible de retrouver le mot de passe à partir d'elle.
    async function hashPassword(password, saltBase64, iterations) {
        const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
        const bits = await crypto.subtle.deriveBits(
            { name: "PBKDF2", hash: "SHA-256", salt: fromBase64(saltBase64), iterations },
            material,
            256
        );
        return toBase64(bits);
    }

    // Vérifie les règles : identifiant de 3 à 20 caractères (lettres, chiffres, _ et -), mot de passe de 6 à 100 caractères.
    // Renvoie un message d'erreur, ou "" si tout est bon.
    function validate(username, password) {
        if (!/^[A-Za-z0-9_-]{3,20}$/.test(username)) {
            return "L'identifiant doit faire 3 à 20 caractères : lettres, chiffres, _ ou -.";
        }
        if (password.length < 6 || password.length > 100) {
            return "Le mot de passe doit faire au moins 6 caractères.";
        }
        return "";
    }

    // CRÉER UN COMPTE. L'équipe de l'invité (si elle existe) est déplacée dans le nouveau compte, qui devient connecté.
    // Renvoie {ok: true} ou {ok: false, error: "message"}.
    async function register(username, password) {
        const problem = validate(username, password);
        if (problem) return { ok: false, error: problem };
        if (!accountsAvailable()) return { ok: false, error: "Comptes indisponibles : ouvre le site en https ou avec un serveur local (voir le guide)." };

        const key = "u:" + username.toLowerCase();
        if (users()[key]) return { ok: false, error: "Cet identifiant existe déjà." };

        const salt = toBase64(crypto.getRandomValues(new Uint8Array(16)));
        const hash = await hashPassword(password, salt, ITERATIONS);

        // On relit les comptes APRÈS le calcul (qui prend un instant) : un autre onglet a pu créer le même identifiant entre-temps.
        const all = users();
        if (all[key]) return { ok: false, error: "Cet identifiant existe déjà." };

        all[key] = { name: username, salt, iterations: ITERATIONS, hash, team: cleanTeam(read(KEY_GUEST, [])) };
        write(KEY_USERS, all);
        write(KEY_GUEST, []);
        write(KEY_SESSION, key);
        notify();
        return { ok: true };
    }

    // SE CONNECTER. Si on avait une équipe d'invité et que le compte a une équipe vide, l'équipe d'invité est reprise.
    // (Si le compte a déjà une équipe, on ne touche à rien : l'équipe d'invité reste là pour plus tard.)
    // Renvoie {ok: true} ou {ok: false, error: "message"}.
    async function login(username, password) {
        if (!accountsAvailable()) return { ok: false, error: "Comptes indisponibles : ouvre le site en https ou avec un serveur local (voir le guide)." };

        const key = "u:" + username.toLowerCase();
        const account = users()[key];
        if (!account) return { ok: false, error: BAD_LOGIN };

        const hash = await hashPassword(password, account.salt, account.iterations);
        if (hash !== account.hash) return { ok: false, error: BAD_LOGIN };

        // Relecture après le calcul, pour ne pas écraser une modification faite entre-temps dans un autre onglet.
        const all = users();
        if (!all[key]) return { ok: false, error: BAD_LOGIN };
        const guest = cleanTeam(read(KEY_GUEST, []));
        if (guest.length > 0 && cleanTeam(all[key].team).length === 0) {
            all[key].team = guest;
            write(KEY_USERS, all);
            write(KEY_GUEST, []);
        }
        write(KEY_SESSION, key);
        notify();
        return { ok: true };
    }

    // SE DÉCONNECTER : l'équipe reste dans le compte ; la page repasse à l'équipe d'invité (vide au départ).
    function logout() {
        write(KEY_SESSION, null);
        notify();
    }

    // Ce que les autres fichiers peuvent utiliser.
    return { MAX, get, has, add, remove, currentUser, register, login, logout, accountsAvailable };
})();
