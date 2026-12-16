// =====================================================================
// pokemon.js : script de la PAGE D'ACCUEIL (index.html)
// =====================================================================
// Ce que fait ce fichier, dans l'ordre :
//   1. demande à l'API PokéAPI la liste des 151 premiers Pokémon ;
//   2. affiche une carte par Pokémon (numéro, image, nom) ;
//   3. gère la recherche (par numéro ou par nom) et le bouton « croix » ;
//   4. au clic sur une carte, ouvre detail.html?id=<numéro>.
// Utilise les éléments HTML de index.html : .list-wrapper, #search-input,
// #number, #name, #not-found-message, #search-close-icon.
// (Le menu de tri et la croix visible sont gérés par search.js.)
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
    displayPokemons(allPokemons);
    notFoundMessage.style.display ="none";
}