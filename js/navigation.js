/* Navegação SPA sincronizada entre cabeçalho, bottom nav e chamadas de ação. */
(function () {
  'use strict';
  const botoes = document.querySelectorAll('[data-target]');
  const telas = document.querySelectorAll('.tela');

  function abrirTela(idTela, atualizarHash = true) {
    const alvo = document.getElementById(idTela);
    if (!alvo || !alvo.classList.contains('tela')) return;

    telas.forEach(tela => {
      const ativa = tela.id === idTela;
      tela.classList.toggle('active', ativa);
      tela.setAttribute('aria-hidden', String(!ativa));
    });

    botoes.forEach(botao => {
      const ativo = botao.dataset.target === idTela;
      botao.classList.toggle('active', ativo);
      if (ativo) botao.setAttribute('aria-current', 'page');
      else botao.removeAttribute('aria-current');
    });

    if (atualizarHash) history.replaceState(null, '', `#${idTela.replace('tela-', '')}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  botoes.forEach(botao => {
    botao.addEventListener('click', (evento) => {
      evento.preventDefault();
      abrirTela(botao.dataset.target);
    });
  });

  const hashInicial = location.hash.replace('#', '');
  const telaInicial = hashInicial ? `tela-${hashInicial}` : 'tela-inicio';
  abrirTela(document.getElementById(telaInicial) ? telaInicial : 'tela-inicio', false);
  window.EcoSPNavigation = { abrirTela };
})();
