// =====================================================================
// search.js : petits comportements de la BARRE DE RECHERCHE (index.html)
// =====================================================================
// Ce fichier ne filtre pas les Pokémon (c'est le travail de pokemon.js).
// Il s'occupe seulement de l'interface :
//   • afficher la croix « × » quand le champ n'est pas vide ;
//   • ouvrir / fermer le petit menu « Trier par » (Numéro / Nom).
// =====================================================================
//
// Éléments utilisés : le champ, la croix, et le bouton de tri (.sort-wrapper).
const inputElement = document.querySelector("#search-input");
const search_icon = document.querySelector("#search-close-icon");
const sort_wrapper = document.querySelector(".sort-wrapper");

// Quand on tape : montrer ou cacher la croix.
inputElement.addEventListener("input", () => {
    handleInputChange(inputElement);
});
// Clic sur la croix.
search_icon.addEventListener("click",
    handleSearchCloseOnClick
);
// Clic sur le bouton de tri : ouvre ou ferme le menu.
sort_wrapper.addEventListener("click",
    handleSortIconOnClick
);

// Ajoute la classe CSS « search-close-icon-visible » (croix visible) si le champ contient du texte,
// la retire sinon. Le style de cette classe est dans style.css.
function handleInputChange(inputElement) {
    const inputValue = inputElement.value;
    if (inputValue !== "") {
        document.querySelector("#search-close-icon").classList.add("search-close-icon-visible");
    } else {
        document.querySelector("#search-close-icon").classList.remove("search-close-icon-visible");
    }
}

// Vide le champ et cache la croix.
function handleSearchCloseOnClick() {
    document.querySelector("#search-input").value = "";
    document.querySelector("#search-close-icon").classList.remove("search-close-icon-visible")
}

// Ouvre / ferme le menu « Trier par » (classe filter-wrapper-open) et assombrit le fond
// (classe filter-wrapper-overlay sur <body>). toggle = ajoute la classe si absente, la retire sinon.
function handleSortIconOnClick() {
    document.querySelector(".filter-wrapper").classList.toggle("filter-wrapper-open");
    document.querySelector("body").classList.toggle("filter-wrapper-overlay");

}