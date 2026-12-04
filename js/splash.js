/* Barra sincronizada de 0 a 100% em 3.000 ms; depois aplica fade-out. */
(function () {
  'use strict';
  const DURACAO = 3000;
  const inicio = performance.now();
  const tela = document.getElementById('splash-screen');
  const barra = document.getElementById('splash-progress-bar');
  const progresso = document.getElementById('splash-progress');
  const percentual = document.getElementById('splash-percentage');
  if (!tela || !barra || !progresso || !percentual) return;

  function animar(agora) {
    const fracao = Math.min((agora - inicio) / DURACAO, 1);
    const valor = Math.round(fracao * 100);
    barra.style.width = `${valor}%`;
    progresso.setAttribute('aria-valuenow', String(valor));
    percentual.textContent = `${valor}%`;
    if (fracao < 1) requestAnimationFrame(animar);
    else window.setTimeout(() => { tela.classList.add('is-hidden'); tela.setAttribute('aria-hidden', 'true'); }, 0);
  }
  requestAnimationFrame(animar);
})();
