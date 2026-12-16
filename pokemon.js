// =====================================================================
// pokemon.js : script de la PAGE D'ACCUEIL (index.html)
// =====================================================================
// Ce que fait ce fichier, dans l'ordre :
//   1. demande à l'API PokéAPI la liste des 151 premiers Pokémon ;
//   2. affiche une carte par Pokémon (numéro, image, nom) ;
//   3. gère la recherche (par numéro ou par nom) et le bouton « croix » ;
//   4. gère le filtre par type (roue des 18 types) : seuls les Pokémon ayant ce type s'affichent ;
//   5. au clic sur une carte, ouvre detail.html?id=<numéro>.
// Utilise les éléments HTML de index.html : .list-wrapper, #search-input,
// #number, #name, #not-found-message, #search-close-icon, #type-wheel, #type-all, #type-icon.
// (Le menu de tri, la croix visible et l'ouverture / fermeture de la roue sont gérés par search.js.)
// =====================================================================
//
// Nombre de Pokémon affichés (la 1re génération en compte 151).
// Pour en afficher plus, changer ce nombre ici ET dans pokemon-detail.js.
const MAX_POKEMON = 151;
// Références vers les éléments de la page (récupérés une seule fois) :
// liste des cartes, champ de recherche, boutons radio « Numéro » / « Nom »,
// message « Pokémon non trouvé ».
const listWrapper = document.querySelector(".list-wrapper");
const searchInput = document.querySelector("#search-input");
const numberFilter = document.querySelector("#number");
const nameFilter = document.querySelector("#name");
const notFoundMessage = document.querySelector("#not-found-message");

// Liste complète des Pokémon reçue de l'API. Elle ne change plus ensuite :
// la recherche filtre une copie, puis on réaffiche.
let allPokemons = [];

// DÉMARRAGE : appel à l'API PokéAPI. On reçoit {name, url} pour chaque Pokémon.
// Le numéro du Pokémon se trouve dans l'url (ex. .../pokemon/25/ → 25).
// Quand la réponse arrive, on garde la liste et on l'affiche.
fetch(`https://pokeapi.co/api/v2/pokemon?limit=${MAX_POKEMON}`)
    .then((response) => response.json())
    .then((data) => {
        allPokemons = data.results;
        displayPokemons(allPokemons);
    })
    
// Appelée juste avant d'ouvrir la page de détail : elle vérifie que l'API répond
// pour ce Pokémon (fiche + espèce). Renvoie true si tout va bien.
// NOTE : les données reçues ne sont pas gardées ; la page de détail refait ses propres appels.
async function fetchPokemonDataBeforeRedirect(id) {
    try {
        const [pokemon, pokemonSpecies] = await Promise.all([
            fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then((res) => res.json()),
            fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`).then((res) => res.json()),
        ]);
    return true;
    } catch (error) {
        console.error("Failed to fetch Pokémon data:");
    }
}

// AFFICHAGE : vide la liste puis crée une carte (div.list-item) par Pokémon.
// Le paramètre est une liste {name, url} : toute la liste, ou le résultat d'une recherche.
function displayPokemons(pokemon) {
    listWrapper.innerHTML="";

    pokemon.forEach((pokemon) => {
        // Extrait le numéro depuis l'adresse : "https://pokeapi.co/api/v2/pokemon/25/" → "25".
        const pokemonID = pokemon.url.split("/")[6];
        const listItem = document.createElement("div");
        listItem.className = "list-item";
        listItem.innerHTML = `
            <div class="number-wrap">
                <p class="caption-fonts">#${pokemonID}</p>
            </div>
            <div class="img-wrap">
                <img src="https://raw.githubusercontent.com/pokeapi/sprites/master/sprites/pokemon/${pokemonID}.png" alt="${pokemon.name}" />
            </div>
            <div class="name-wrap">
                <p class="body3-fonts">${pokemon.name}</p>
            </div>
        `;

        // Clic sur une carte : on vérifie l'API puis on va sur la page de détail avec le numéro dans l'adresse.
        listItem.addEventListener("click", async () => {
            const success = await fetchPokemonDataBeforeRedirect(pokemonID);
            if (success) {
                window.location.href = `./detail.html?id=${pokemonID}`;
            }
        });

        listWrapper.appendChild(listItem);
    });

}

// RECHERCHE : à chaque touche relâchée dans le champ, on relance le filtre.
searchInput.addEventListener("keyup", handleSearch);

// Filtre la liste selon le texte saisi : par début du numéro si « Numéro » est coché,
// par début du nom si « Nom » est coché. Puis réaffiche et montre le message
// « Pokémon non trouvé » s'il n'y a aucun résultat.
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    let filteredPokemons;

    if (numberFilter.checked) {
        filteredPokemons = allPokemons.filter((pokemon) => {
            const pokemonID = pokemon.url.split("/")[6];
            return pokemonID.startsWith(searchTerm);
        });
    } else if (nameFilter.checked) {
        filteredPokemons = allPokemons.filter((pokemon) => {
            return pokemon.name.toLowerCase().startsWith(searchTerm);
        });
    } else {
        filteredPokemons = allPokemons;
    }

    // FILTRE PAR TYPE : s'il y a un type choisi, on ne garde que les Pokémon dont le numéro est dans la liste de ce type
    // (cette liste contient les Pokémon qui ont ce type en 1er OU en 2e type). Il se combine avec la recherche ci-dessus.
    if (selectedType) {
        const idsOfType = typeCache[selectedType];
        filteredPokemons = filteredPokemons.filter((pokemon) => idsOfType.has(pokemon.url.split("/")[6]));
    }

    displayPokemons(filteredPokemons);

    if (filteredPokemons.length === 0) {
        notFoundMessage.style.display = "block";
    } else {
        notFoundMessage.style.display = "none";
    }
}

// Croix du champ de recherche : vide la recherche et réaffiche tous les Pokémon.
// (Son apparition est gérée par search.js.)
const closeButton = document.querySelector("#search-close-icon");
closeButton.addEventListener("click", clearSearch);

function clearSearch() {
    searchInput.value = "";
    // On repasse par handleSearch (et non displayPokemons(allPokemons)) pour garder le filtre de type s'il y en a un.
    handleSearch();
}

// =====================================================================
// FILTRE PAR TYPE (roue des types)
// =====================================================================
// Les 18 types, dans l'ordre de la roue (le 1er est en haut, puis dans le sens des aiguilles d'une montre).
//   key   = nom du type chez PokéAPI (sert dans l'adresse de l'API) ;
//   label = nom affiché sur le bouton ;
//   color = couleur du bouton (mêmes couleurs que typeColors dans pokemon-detail.js : à changer aux deux endroits).
const TYPES = [
    { key: "normal",   label: "Normal",    color: "#A8A780" },
    { key: "fire",     label: "Feu",       color: "#F08030" },
    { key: "water",    label: "Eau",       color: "#6890F0" },
    { key: "electric", label: "Électrik",  color: "#F8D030" },
    { key: "grass",    label: "Plante",    color: "#78C850" },
    { key: "ice",      label: "Glace",     color: "#98D8D8" },
    { key: "fighting", label: "Combat",    color: "#C03028" },
    { key: "poison",   label: "Poison",    color: "#A040A0" },
    { key: "ground",   label: "Sol",       color: "#E0C068" },
    { key: "flying",   label: "Vol",       color: "#A890F0" },
    { key: "psychic",  label: "Psy",       color: "#F85888" },
    { key: "bug",      label: "Insecte",   color: "#A8B820" },
    { key: "rock",     label: "Roche",     color: "#B8A038" },
    { key: "ghost",    label: "Spectre",   color: "#705898" },
    { key: "dragon",   label: "Dragon",    color: "#7038F8" },
    { key: "dark",     label: "Ténèbres",  color: "#705848" },
    { key: "steel",    label: "Acier",     color: "#B8B8D0" },
    { key: "fairy",    label: "Fée",       color: "#EE99AC" },
];

// Éléments de la roue (définis dans index.html).
const typeWheel = document.querySelector("#type-wheel");
const typeAllButton = document.querySelector("#type-all");
const typeIconButton = document.querySelector("#type-icon");

// Type choisi (clé de TYPES, ou null = tous les types).
let selectedType = null;
// Mémoire des listes déjà reçues : { fire: Set("4","5","6",...), ... }. Chaque type n'est demandé à l'API qu'une seule fois.
const typeCache = {};
// Numéro de la dernière demande : permet d'ignorer une réponse arrivée trop tard si on a cliqué sur un autre type entre-temps.
let lastTypeRequest = 0;

// Création des 18 boutons de la roue. Le numéro --i (0 à 17) est lu par style.css pour placer le bouton sur le cercle.
TYPES.forEach((type, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "type-btn";
    button.textContent = type.label;
    button.dataset.type = type.key;
    button.style.setProperty("--i", index);
    button.style.backgroundColor = type.color;
    button.addEventListener("click", () => selectType(type.key));
    typeWheel.appendChild(button);
});

// Bouton du centre : retire le filtre.
typeAllButton.addEventListener("click", () => selectType(null));

// Choisit un type (ou null pour tous), récupère sa liste de Pokémon si besoin, puis réaffiche la liste.
async function selectType(typeKey) {
    const request = ++lastTypeRequest;
    closeTypeWheel(); // fonction de search.js

    // 1re fois qu'on choisit ce type : on demande à l'API la liste de tous les Pokémon de ce type.
    // Réponse : data.pokemon = [{ pokemon: { name, url } }, ...]. Chaque Pokémon à 2 types apparaît dans les DEUX types.
    // On garde le numéro (extrait de l'url) de chacun ; les numéros > 151 (formes spéciales) ne sont jamais dans la liste, donc sans effet.
    if (typeKey && !typeCache[typeKey]) {
        try {
            const data = await fetch(`https://pokeapi.co/api/v2/type/${typeKey}`).then((res) => res.json());
            typeCache[typeKey] = new Set(data.pokemon.map((entry) => entry.pokemon.url.split("/")[6]));
        } catch (error) {
            console.error("Failed to fetch type data:", error);
            return;
        }
    }
    if (request !== lastTypeRequest) return;

    selectedType = typeKey;
    updateTypeButtons();
    handleSearch();
}

// Met à jour l'aspect : contour rouge sur le type choisi, bouton rond de l'en-tête coloré (blanc si aucun filtre).
function updateTypeButtons() {
    document.querySelectorAll(".type-btn").forEach((button) => {
        button.classList.toggle("type-btn-active", button.dataset.type === selectedType);
    });
    const type = TYPES.find((t) => t.key === selectedType);
    typeIconButton.style.backgroundColor = type ? type.color : "";
    typeIconButton.classList.toggle("type-wrap-active", Boolean(type));
}