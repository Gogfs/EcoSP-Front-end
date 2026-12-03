
// ELEMENTOS DO MODAL

const modal = document.getElementById("newsletterModal");
const closeButton = document.getElementById("closeNewsletter");
const form = document.getElementById("newsletterForm");
const emailInput = document.getElementById("newsletterEmail");
const feedback = document.getElementById("newsletterFeedback");

const LISTA_KEY = "ecosp-newsletter";          // lista JSON de inscritos
const INSCRITO_KEY = "ecosp-newsletter-inscrito"; // evita reabrir


// FUNÇÕES AUXILIARES

function lerLista() {
    try {
        return JSON.parse(localStorage.getItem(LISTA_KEY)) || [];
    } catch (erro) {
        return [];
    }
}

function abrirModal() {
    modal.classList.add("active");
    emailInput.focus();
}

function fecharModal() {
    modal.classList.remove("active");
}


// VERIFICAR SE O MODAL EXISTE

if (!modal) {
    console.error("Modal não encontrado! Verifique o HTML.");
} else {

    // ABRIR MODAL APÓS 20 SEGUNDOS (SE AINDA NÃO SE INSCREVEU)

    if (localStorage.getItem(INSCRITO_KEY) !== "true") {
        setTimeout(abrirModal, 20000);
    }


    // FECHAR NO X

    closeButton.addEventListener("click", fecharModal);


    // FECHAR CLICANDO FORA

    modal.addEventListener("click", (event) => {

        if (event.target === modal) {
            fecharModal();
        }

    });


    // FECHAR COM A TECLA ESC

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape" && modal.classList.contains("active")) {
            fecharModal();
        }

    });


    // ENVIAR FORMULÁRIO

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        if (!emailInput.checkValidity()) {
            emailInput.reportValidity();
            return;
        }

        // SALVAR NA LISTA JSON DO LOCALSTORAGE

        const email = emailInput.value.trim().toLowerCase();
        const lista = lerLista();

        if (!lista.some((item) => item.email === email)) {
            lista.push({
                email: email,
                data: new Date().toISOString()
            });
        }

        localStorage.setItem(LISTA_KEY, JSON.stringify(lista));
        localStorage.setItem(INSCRITO_KEY, "true");

        feedback.textContent =
            "E-mail registrado com sucesso! Obrigada por participar.";

        form.reset();

        // FECHAR SUAVEMENTE APÓS O FEEDBACK

        setTimeout(() => {
            modal.classList.add("closing");

            setTimeout(() => {
                fecharModal();
                modal.classList.remove("closing");
                feedback.textContent = "";
            }, 300);
        }, 1800);

    });

}
