/* A tela de extrato consulta o mesmo estado usado pelo catálogo de recompensas. */
(function () {
  'use strict';
  const formato = valor => Number(valor).toLocaleString('pt-BR');

  function atualizarSaldoExtrato() {
    const saldo = window.EcoSPStore.getSaldo();
    const home = document.getElementById('home-saldo');
    const extrato = document.getElementById('extrato-saldo');
    if (home) home.textContent = formato(saldo);
    if (extrato) extrato.textContent = formato(saldo);
  }

  function renderizarHistorico() {
    const corpo = document.getElementById('historico-corpo');
    if (!corpo) return;
    const dados = window.EcoSPStore.getHistorico();
    if (!dados.length) {
      corpo.innerHTML = '<tr><td colspan="6" class="historico-vazio">Ainda não há movimentações registradas. Faça um descarte ou resgate uma recompensa para começar seu histórico.</td></tr>';
      return;
    }
    corpo.innerHTML = dados.map(item => {
      const tipo = item.tipo === 'saida' || Number(item.pontos) < 0 ? 'saida' : 'entrada';
      const pontos = Number(item.pontos) || 0;
      const pontosTexto = `${pontos > 0 ? '+' : ''}${formato(pontos)} pts`;
      return `<tr>
        <td>${escapar(item.data || '—')}</td>
        <td>${escapar(item.ecoponto || item.transacao || '—')}</td>
        <td>${escapar(item.material || '—')}</td>
        <td>${escapar(item.peso || '—')}</td>
        <td class="${tipo === 'saida' ? 'pontos-saida' : 'pontos-entrada'}">${pontosTexto}</td>
        <td><span class="status-historico ${tipo === 'saida' ? 'saida' : ''}">${escapar(item.status || 'Registrado')}</span></td>
      </tr>`;
    }).join('');
  }

  function escapar(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function atualizarTela() { atualizarSaldoExtrato(); renderizarHistorico(); }
  document.addEventListener('DOMContentLoaded', atualizarTela);
  window.addEventListener('ecosp:atualizado', atualizarTela);
})();
