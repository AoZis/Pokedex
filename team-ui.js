// =====================================================================
// team-ui.js : PANNEAU « MON ÉQUIPE » de la PAGE D'ACCUEIL (index.html)
// =====================================================================
// Ce fichier s'occupe de l'AFFICHAGE : le bouton « Mon équipe », le panneau avec les 6 emplacements,
// et le formulaire de connexion / création de compte. Les données (équipe, comptes) sont gérées par team.js (objet « Team »).
// Éléments HTML utilisés (tous dans index.html) : #team-open-btn, #team-count, #team-overlay, #team-close,
// #team-owner, #team-slots, #auth-out, #auth-in, #auth-form, #auth-user, #auth-pass, #auth-error, #auth-submit,
// #tab-login, #tab-register, #logout-btn.
// Apparence : style.css, section « ÉQUIPE ET COMPTE ».
// =====================================================================

// Références vers les éléments de la page.
const teamOpenBtn = document.querySelector("#team-open-btn");
const teamCount = document.querySelector("#team-count");
const teamOverlay = document.querySelector("#team-overlay");
const teamCloseBtn = document.querySelector("#team-close");
const teamOwner = document.querySelector("#team-owner");
const teamSlots = document.querySelector("#team-slots");
const authOut = document.querySelector("#auth-out");
const authIn = document.querySelector("#auth-in");
const authForm = document.querySelector("#auth-form");
const authUser = document.querySelector("#auth-user");
const authPass = document.querySelector("#auth-pass");
const authError = document.querySelector("#auth-error");
const authSubmit = document.querySelector("#auth-submit");
const tabLogin = document.querySelector("#tab-login");
const tabRegister = document.querySelector("#tab-register");
const logoutBtn = document.querySelector("#logout-btn");

// Mode du formulaire : "login" (se connecter) ou "register" (créer un compte).
let authMode = "login";

// ---------------------------------------------------------------
// AFFICHAGE : redessine le bouton et le panneau d'après l'état actuel (équipe + connexion)
// ---------------------------------------------------------------
function renderTeam() {
    const team = Team.get();
    const user = Team.currentUser();

    // Bouton de l'en-tête : « Mon équipe 2/6 ».
    teamCount.textContent = `${team.length}/${Team.MAX}`;

    // Ligne sous le titre : qui est connecté.
    teamOwner.textContent = user
        ? `Connecté : ${user}`
        : "Non connecté : l'équipe est gardée dans ce navigateur.";

    // Les 6 emplacements : une carte par Pokémon de l'équipe, puis des emplacements libres.
    teamSlots.innerHTML = "";
    for (let i = 0; i < Team.MAX; i++) {
        const slot = document.createElement("div");
        const member = team[i];

        if (member) {
            slot.className = "team-slot";
            const name = member.name ? member.name.charAt(0).toUpperCase() + member.name.slice(1) : `#${member.id}`;

            // Clic sur la carte : ouvre la page de détail de ce Pokémon.
            slot.addEventListener("click", () => {
                window.location.href = `./detail.html?id=${member.id}`;
            });

            const img = document.createElement("img");
            img.src = `https://raw.githubusercontent.com/pokeapi/sprites/master/sprites/pokemon/${member.id}.png`;
            img.alt = name;
            slot.appendChild(img);

            const label = document.createElement("p");
            label.className = "body3-fonts";
            label.textContent = name; // textContent : le nom est du texte, jamais du HTML
            slot.appendChild(label);

            // Petite croix : retire le Pokémon (stopPropagation = ne pas ouvrir la fiche en même temps).
            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "team-slot-remove";
            removeBtn.textContent = "×";
            removeBtn.setAttribute("aria-label", `Retirer ${name} de l'équipe`);
            removeBtn.addEventListener("click", (event) => {
                event.stopPropagation();
                Team.remove(member.id);
            });
            slot.appendChild(removeBtn);
        } else {
            slot.className = "team-slot team-slot-empty";
            const label = document.createElement("p");
            label.className = "body3-fonts";
            label.textContent = "Libre";
            slot.appendChild(label);
        }
        teamSlots.appendChild(slot);
    }

    // Zone compte : formulaire si personne n'est connecté, bouton « Se déconnecter » sinon.
    authOut.style.display = user ? "none" : "block";
    authIn.style.display = user ? "block" : "none";
}

// À chaque changement (ajout, retrait, connexion...), on redessine. L'événement « team-changed » vient de team.js.
document.addEventListener("team-changed", renderTeam);

// ---------------------------------------------------------------
// OUVRIR / FERMER le panneau
// ---------------------------------------------------------------
function openTeamPanel() {
    renderTeam();
    teamOverlay.classList.add("team-overlay-open");
    teamCloseBtn.focus();
}

function closeTeamPanel() {
    teamOverlay.classList.remove("team-overlay-open");
    teamOpenBtn.focus();
}

teamOpenBtn.addEventListener("click", openTeamPanel);
teamCloseBtn.addEventListener("click", closeTeamPanel);
// Clic sur le fond sombre (pas sur le panneau) ou touche Échap : on ferme.
teamOverlay.addEventListener("click", (event) => {
    if (event.target === teamOverlay) closeTeamPanel();
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && teamOverlay.classList.contains("team-overlay-open")) closeTeamPanel();
});

// ---------------------------------------------------------------
// FORMULAIRE : « Connexion » / « Créer un compte »
// ---------------------------------------------------------------
// Change de mode : onglet actif, texte du bouton, et type d'aide du navigateur pour le mot de passe.
function setAuthMode(mode) {
    authMode = mode;
    tabLogin.classList.toggle("auth-tab-active", mode === "login");
    tabRegister.classList.toggle("auth-tab-active", mode === "register");
    authSubmit.textContent = mode === "login" ? "Se connecter" : "Créer le compte";
    authPass.setAttribute("autocomplete", mode === "login" ? "current-password" : "new-password");
    authError.textContent = "";
}
tabLogin.addEventListener("click", () => setAuthMode("login"));
tabRegister.addEventListener("click", () => setAuthMode("register"));

// Envoi du formulaire : appelle Team.login ou Team.register (team.js), affiche l'erreur éventuelle.
authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    authError.textContent = "";
    authSubmit.disabled = true; // évite un double clic pendant le calcul du mot de passe
    try {
        const username = authUser.value.trim();
        const result = authMode === "login"
            ? await Team.login(username, authPass.value)
            : await Team.register(username, authPass.value);

        if (result.ok) {
            authUser.value = "";
            authPass.value = "";
            renderTeam();
        } else {
            authError.textContent = result.error;
        }
    } finally {
        authSubmit.disabled = false;
    }
});

logoutBtn.addEventListener("click", () => Team.logout());

// ---------------------------------------------------------------
// DÉMARRAGE
// ---------------------------------------------------------------
renderTeam();
// Le lien « Voir mon équipe » de la page de détail mène à index.html#equipe : on ouvre alors le panneau tout de suite.
if (window.location.hash === "#equipe") openTeamPanel();
