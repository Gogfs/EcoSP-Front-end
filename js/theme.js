/* Tema claro/escuro compartilhado com persistência em uma única chave. */
(function () {
  'use strict';
  const CHAVE_TEMA = 'ecosp_tema';
  const botao = document.getElementById('btn-tema');
  const raiz = document.documentElement;

  function aplicarTema(tema, salvar = false) {
    const valor = tema === 'dark' ? 'dark' : 'light';
    raiz.setAttribute('data-theme', valor);
    if (botao) {
      botao.textContent = valor === 'dark' ? '☀️' : '🌙';
      botao.setAttribute('aria-pressed', String(valor === 'dark'));
      botao.setAttribute('aria-label', valor === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
    }
    if (salvar) {
      try { localStorage.setItem(CHAVE_TEMA, valor); }
      catch (erro) { console.warn('Não foi possível salvar a preferência de tema.', erro); }
    }
  }

  let temaSalvo = 'light';
  try { temaSalvo = localStorage.getItem(CHAVE_TEMA) || 'light'; } catch (erro) { /* mantém claro */ }
  aplicarTema(temaSalvo);
  botao?.addEventListener('click', () => aplicarTema(raiz.dataset.theme === 'dark' ? 'light' : 'dark', true));
})();
