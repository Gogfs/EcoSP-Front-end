/* Newsletter: abre após 20 segundos e guarda inscrições em formato JSON no localStorage. */
(function () {
  'use strict';
  const modal = document.getElementById('newsletterModal');
  const closeButton = document.getElementById('closeNewsletter');
  const form = document.getElementById('newsletterForm');
  const emailInput = document.getElementById('newsletterEmail');
  const feedback = document.getElementById('newsletterFeedback');
  const LISTA_KEY = 'ecosp-newsletter';
  const INSCRITO_KEY = 'ecosp-newsletter-inscrito';
  if (!modal || !form || !emailInput || !feedback) return;

  function lerLista() {
    try { const dados = JSON.parse(localStorage.getItem(LISTA_KEY) || '[]'); return Array.isArray(dados) ? dados : []; }
    catch (erro) { return []; }
  }
  function abrirModal() {
    modal.classList.remove('closing');
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    window.setTimeout(() => emailInput.focus(), 50);
  }
  function fecharModal() {
    if (!modal.classList.contains('active')) return;
    modal.classList.add('closing');
    modal.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => { modal.classList.remove('active', 'closing'); }, 300);
  }

  let jaInscrito = false;
  try { jaInscrito = localStorage.getItem(INSCRITO_KEY) === 'true'; } catch (erro) { /* segue sem persistência */ }
  if (!jaInscrito) window.setTimeout(() => {
    try { if (localStorage.getItem(INSCRITO_KEY) !== 'true') abrirModal(); }
    catch (erro) { abrirModal(); }
  }, 20000);

  closeButton?.addEventListener('click', fecharModal);
  modal.addEventListener('click', evento => { if (evento.target === modal) fecharModal(); });
  document.addEventListener('keydown', evento => { if (evento.key === 'Escape') fecharModal(); });

  form.addEventListener('submit', evento => {
    evento.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    if (!emailInput.checkValidity()) { emailInput.reportValidity(); return; }
    const lista = lerLista();
    if (!lista.some(item => item.email === email)) lista.push({ email, dataCadastro: new Date().toISOString() });
    try {
      localStorage.setItem(LISTA_KEY, JSON.stringify(lista));
      localStorage.setItem(INSCRITO_KEY, 'true');
      feedback.textContent = 'Inscrição realizada com sucesso. Obrigado por fazer parte da EcoSP!';
      form.reset();
      window.setTimeout(fecharModal, 1600);
    } catch (erro) {
      feedback.textContent = 'Não foi possível salvar sua inscrição neste navegador.';
    }
  });
})();
