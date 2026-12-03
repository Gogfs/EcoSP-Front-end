
// ALTERNADOR DE TEMA (CLARO / ESCURO)

const themeButton = document.querySelector(".theme-button");
const THEME_KEY = "ecosp-tema";


// APLICAR TEMA

function aplicarTema(tema) {

    document.documentElement.setAttribute("data-theme", tema);

    if (themeButton) {
        themeButton.textContent = tema === "dark" ? "☀️" : "🌙";
        themeButton.setAttribute("aria-pressed", tema === "dark");
        themeButton.setAttribute(
            "aria-label",
            tema === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
        );
    }

}


// CARREGAR PREFERÊNCIA SALVA (PERSISTE APÓS F5)

let temaSalvo = "light";

try {
    temaSalvo = localStorage.getItem(THEME_KEY) || "light";
} catch (erro) {
    console.warn("localStorage indisponível.");
}

aplicarTema(temaSalvo);


// CLIQUE NO BOTÃO

if (themeButton) {

    themeButton.addEventListener("click", () => {

        const atual = document.documentElement.getAttribute("data-theme");
        const novo = atual === "dark" ? "light" : "dark";

        aplicarTema(novo);

        try {
            localStorage.setItem(THEME_KEY, novo);
        } catch (erro) {
            console.warn("Não foi possível salvar o tema.");
        }

    });

}
