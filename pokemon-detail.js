// =====================================================================
// pokemon-detail.js : script de la PAGE DE DÉTAIL (detail.html)
// =====================================================================
// Ce que fait ce fichier, dans l'ordre :
//   1. lit le numéro du Pokémon dans l'adresse (detail.html?id=25) ;
//   2. demande à PokéAPI ses informations et son texte de description ;
//   3. remplit la page : nom, numéro, image, types, poids, taille, capacités, statistiques ;
//   4. colore la page selon le type principal (feu = orange, eau = bleu...) ;
//   5. fait fonctionner les flèches gauche / droite (Pokémon précédent / suivant) ;
//   6. gère le bouton « Ajouter à mon équipe » (l'équipe elle-même est gardée par team.js).
// =====================================================================
//
// Numéro du Pokémon actuellement affiché (sert aussi à ignorer une réponse trop tardive).
let currentPokemonId = null;

// DÉMARRAGE : quand la page est prête, on lit « ?id=... » dans l'adresse.
// Si le numéro n'est pas entre 1 et 151, retour à l'accueil.
document.addEventListener("DOMContentLoaded", () => {
    const MAX_POKEMON = 151;
    const pokemonID = new URLSearchParams(window.location.search).get("id");
    const id = parseInt(pokemonID, 10);

    if (id < 1 || id > MAX_POKEMON) {
        return (window.location.href = "./index.html");
    }

    currentPokemonId = id;
    loadPokemon(id);
});

// CHARGEMENT d'un Pokémon : appelle l'API puis remplit la page.
// Renvoie true si tout s'est bien passé, false en cas d'erreur.
async function loadPokemon(id) {
    try {
        // Deux appels lancés en même temps : /pokemon/<id> (types, poids, statistiques...)
        // et /pokemon-species/<id> (textes de description).
        const [pokemon, pokemonSpecies] = await Promise.all([
            fetch(`https://pokeapi.co/api/v2/pokemon/${id}/`).then((res) => res.json()),
            fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}/`).then((res) => res.json()), 
        ]);

        const abilitiesWrapper = document.querySelector(".pokemon-detail-wrap .pokemon-detail-move");
        
        abilitiesWrapper.innerHTML = "";

        // On n'affiche que si c'est toujours le Pokémon demandé (évite un mélange si on clique vite sur les flèches).
        // Ensuite : remplissage de la page, texte de description, puis flèches.
        if (currentPokemonId === id) {
            displayPokemonDetails(pokemon);
            setupTeamButton(pokemon.id, pokemon.name);
                const flavorText = getEnglishFlavorText(pokemonSpecies);
                document.querySelector(".body3-fonts.pokemon-description").textContent = flavorText;

                const [leftArrow, rightArrow] = ["#leftArrow", "#rightArrow"].map((sel) => 
                document.querySelector(sel)
            );
            leftArrow.removeEventListener("click", navigatePokemon);
            rightArrow.removeEventListener("click", navigatePokemon);

            // Flèches : la gauche mène au numéro précédent (sauf pour le n° 1),
            // la droite au suivant (sauf pour le n° 151).
            if (id !== 1) {
                leftArrow.addEventListener("click", () => {
                    navigatePokemon(id - 1);
                });
            }
            if (id !== 151) {
                rightArrow.addEventListener("click", () => {
                    navigatePokemon(id + 1);
                });
            }
            // Met à jour l'adresse dans le navigateur sans recharger la page.
            window.history.pushState({}, "", `./detail.html?id=${id}`);
        }
        return true
    }
    catch (error) {
        console.error("Erreur détécté lors du chargement du Pokémon", error);
        return false;
    }
}

// Appelée par les flèches : change de Pokémon et recharge la page de détail.
async function navigatePokemon(id) {
    currentPokemonId = id;
    await loadPokemon(id);
}

// COULEURS DES TYPES : à chaque type de Pokémon correspond une couleur (fond de la page, badges, barres).
// Pour changer une couleur, modifier le code hexadécimal ici.
const typeColors = {
    normal: "#A8A780",
    fire: "#F08030",
    water: "#6890F0",
    electric: "#F8D030",
    grass: "#78C850",
    ice: "#98D8D8",
    fighting: "#C03028",
    poison: "#A040A0",
    ground: "#E0C068",
    flying: "#A890F0",
    psychic: "#F85888",
    bug: "#A8B820",
    rock: "#B8A038",
    ghost: "#705898",
    dragon: "#7038F8",
    dark: "#705848",
    steel: "#B8B8D0",
    fairy: "#EE99AC",
};

// Outil : applique une même propriété CSS (ex. backgroundColor) à une liste d'éléments.
function setElementStyles(elements, cssProperty, value) {
    elements.forEach((element) => {
        element.style[cssProperty] = value;
    });
}

// Outil : convertit une couleur "#A8A780" en "168, 167, 128" (rouge, vert, bleu),
// pour pouvoir ensuite la rendre transparente avec rgba(...).
function rgbaFromHex(hexColor) {
    return [
        parseInt(hexColor.slice(1, 3), 16),
        parseInt(hexColor.slice(3, 5), 16),
        parseInt(hexColor.slice(5, 7), 16)
    ].join(", ");
}

// Colore toute la page avec la couleur du TYPE PRINCIPAL (le premier type de la liste) :
// fond, badges de type, noms des statistiques et barres de progression.
function setTypeBackgroundColor(pokemon) {
    const mainType = pokemon.types[0].type.name;
    const color = typeColors[mainType];

    if (!color) {
        console.warn(`Couleur non définie pour le type: ${mainType}`);
        return;
    }

    const detailMainElement = document.querySelector(".detail-main");
    setElementStyles([detailMainElement], "backgroundColor", color);
    setElementStyles([detailMainElement], "borderColor", color);

    setElementStyles(document.querySelectorAll(".power-wrapper > p"), "backgroundColor", color);
    // Le bouton « Ajouter à mon équipe » prend aussi la couleur du type.
    setElementStyles([document.querySelector("#team-add-btn")], "backgroundColor", color);
    setElementStyles(document.querySelectorAll(".stats-wrap p.stats"), "color", color);
    setElementStyles(document.querySelectorAll(".stats-wrap .progress-bar"), "color", color);

    const rgbaColor = rgbaFromHex(color);
    // Les barres <progress> ne se colorent pas directement : on ajoute une balise <style>
    // avec des règles pour ::-webkit-progress-bar (fond) et ::-webkit-progress-value (partie remplie).
    const styleTag = document.createElement("style");
    styleTag.innerHTML = `
        .stats-wrap .progress-bar::-webkit-progress-bar {
            background-color: rgba(${rgbaColor}, 0.5);
        }
        .stats-wrap .progress-bar::-webkit-progress-value {
            background-color: ${color};
        }
    `;
    document.head.appendChild(styleTag);
}

// Outil : "bulbasaur" → "Bulbasaur".
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

// Outil : crée une balise (ex. "p"), lui donne des propriétés (className, textContent...)
// et l'ajoute dans un parent. Renvoie la balise créée.
function createAndAppendElement(parent, tag, options = {})
{
    const element = document.createElement(tag);
    Object.keys(options).forEach((key) => {
        element[key] = options[key];
    });
    parent.appendChild(element);
    return element;
}

// REMPLISSAGE DE LA PAGE à partir des données de l'API (nom, numéro, image, types, poids,
// taille, capacités, statistiques) ; à la fin, colore la page.
function displayPokemonDetails(pokemon) {
    const { name, id, types, weight, height, abilities, stats } = pokemon;
    const capitalizePokemonName = capitalizeFirstLetter(name);
    document.querySelector("title").textContent = capitalizePokemonName;

    const detailMainElement = document.querySelector(".detail-main");
    detailMainElement.classList.add(name.toLowerCase());

    document.querySelector(".name-wrap .name").textContent = capitalizePokemonName;

    document.querySelector(".pokemon-id-wrap .body2-fonts").textContent = `#${String(id).padStart(3, "0")}`;

    const imageElement = document.querySelector(".detail-img-wrapper img");
    imageElement.src = `https://raw.githubusercontent.com/Pokeapi/sprites/master/sprites/pokemon/${id}.png`;
    imageElement.alt = name;

    // Badges de types (ex. grass, poison) : un <p> par type, avec le nom du type comme classe.
    const typeWrapper = document.querySelector(".power-wrapper");
    typeWrapper.innerHTML = "";
    types.forEach(({ type}) => {
        createAndAppendElement(typeWrapper, "p", {className: `body3-fonts type ${type.name}`, textContent: type.name,});
    });

    // L'API donne le poids en hectogrammes et la taille en décimètres : on divise par 10 pour obtenir kg et m.
    document.querySelector(".pokemon-detail-wrap .pokemon-detail p.body3-fonts.weight").textContent = `${weight / 10}kg`;
    document.querySelector(".pokemon-detail-wrap .pokemon-detail p.body3-fonts.height").textContent = `${height / 10}m`;

    // Capacités du Pokémon (colonne « Move ») : un <p> par capacité.
    const abilitiesWrapper = document.querySelector(".pokemon-detail-wrap .pokemon-detail-move");
    abilities.forEach(({ ability}) => {
        createAndAppendElement(abilitiesWrapper, "p", {className: "body3-fonts", textContent: ability.name,});
    });

    // Statistiques de base : une ligne par statistique (nom abrégé, valeur sur 3 chiffres, barre de progression).
    const statsWrapper = document.querySelector(".stats-wrapper");
    statsWrapper.innerHTML = "";
    // Noms abrégés affichés pour chaque statistique de l'API.
    const statNameMapping = {
        hp: "HP",
        attack: "ATK",
        defense: "DEF",
        "special-attack": "SATK",
        "special-defense": "SDEF",
        speed: "SPD",
    };

    // La barre est graduée de 0 à 251 (valeur maximale possible d'une statistique de base).
    stats.forEach(({stat, base_stat}) => {
        const statDiv = document.createElement("div");
        statDiv.className = "stats-wrap";
        statsWrapper.appendChild(statDiv);

        createAndAppendElement(statDiv, "p", {className: "body3-fonts stats", textContent: statNameMapping[stat.name],});
        createAndAppendElement(statDiv, "p", {className: "body3-fonts", textContent: String(base_stat).padStart(3, "0"),});
        createAndAppendElement(statDiv, "progress", {className: "progress-bar",value:base_stat, max: 251,});
    });
    
    setTypeBackgroundColor(pokemon);
}

// Cherche dans les textes de l'API la première description EN ANGLAIS et enlève les
// sauts de page (\f). Renvoie une chaîne vide si aucune n'existe.
function getEnglishFlavorText(pokemonSpecies) {
        for (let entry of pokemonSpecies.flavor_text_entries){
            if (entry.language.name === "en") {
                let flavor = entry.flavor_text.replace(/\f/g,"")
                return flavor;
            };
        };
        return "";
    };

// =====================================================================
// BOUTON « AJOUTER À MON ÉQUIPE » (utilise l'objet Team de team.js)
// =====================================================================
// Prépare le bouton pour le Pokémon affiché : texte (ajouter ou retirer selon qu'il est déjà dans l'équipe) et clic.
// Appelée à chaque chargement d'un Pokémon, donc aussi quand on change avec les flèches.
// On utilise onclick (et non addEventListener) pour que le nouveau clic REMPLACE l'ancien au lieu de s'empiler.
// Fonction qui remet le bouton à jour (gardée ici pour pouvoir retirer l'écouteur au changement de Pokémon).
let teamButtonRefresh = null;

function setupTeamButton(id, name) {
    const button = document.querySelector("#team-add-btn");
    const message = document.querySelector("#team-add-msg");

    // Texte et aspect du bouton + compteur « Équipe : 2/6 ».
    function refresh(extraMessage) {
        const inTeam = Team.has(id);
        button.textContent = inTeam ? "Retirer de mon équipe" : "Ajouter à mon équipe";
        button.classList.toggle("team-add-btn-in", inTeam);
        message.textContent = extraMessage || `Équipe : ${Team.get().length}/${Team.MAX}`;
    }

    button.onclick = () => {
        if (Team.has(id)) {
            Team.remove(id);
            refresh();
            return;
        }
        const result = Team.add(id, name);
        if (result.ok) {
            refresh();
        } else if (result.reason === "full") {
            refresh(`Équipe complète (${Team.MAX}/${Team.MAX}) : retire un Pokémon dans « Mon équipe ».`);
        } else {
            refresh("Impossible d'ajouter ce Pokémon.");
        }
    };

    // Si l'équipe change dans un autre onglet, le bouton se met à jour. Un seul écouteur est gardé :
    // l'ancien (d'un Pokémon vu juste avant avec les flèches) est retiré avant d'ajouter le nouveau.
    document.removeEventListener("team-changed", teamButtonRefresh);
    teamButtonRefresh = () => refresh();
    document.addEventListener("team-changed", teamButtonRefresh);

    refresh();
}
