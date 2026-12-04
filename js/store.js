/* Estado compartilhado da aplicação EcoSP. As telas não devem manter saldos separados. */
(function () {
  'use strict';
  const KEYS = { saldo: 'ecosp_saldo', historico: 'ecosp_historico' };
  const SALDO_INICIAL = 1250;

  function lerJSON(chave, fallback) {
    try {
      const valor = localStorage.getItem(chave);
      return valor === null ? fallback : JSON.parse(valor);
    } catch (erro) {
      console.warn(`Não foi possível ler ${chave} do armazenamento local.`, erro);
      return fallback;
    }
  }

  function getSaldo() {
    try {
      const salvo = localStorage.getItem(KEYS.saldo);
      if (salvo === null || !Number.isFinite(Number(salvo))) {
        localStorage.setItem(KEYS.saldo, String(SALDO_INICIAL));
        return SALDO_INICIAL;
      }
      return Math.max(0, Number(salvo));
    } catch (erro) {
      console.warn('Armazenamento local indisponível; usando saldo inicial.', erro);
      return SALDO_INICIAL;
    }
  }

  function getHistorico() {
    const dados = lerJSON(KEYS.historico, []);
    return Array.isArray(dados) ? dados : [];
  }

  function notificar(tipo) {
    window.dispatchEvent(new CustomEvent('ecosp:atualizado', { detail: { tipo } }));
  }

  function setSaldo(novoSaldo) {
    const valor = Number(novoSaldo);
    if (!Number.isFinite(valor) || valor < 0) throw new Error('Saldo inválido.');
    localStorage.setItem(KEYS.saldo, String(Math.floor(valor)));
    notificar('saldo');
    return Math.floor(valor);
  }

  function adicionarTransacao(transacao) {
    const atual = getHistorico();
    atual.unshift({ ...transacao, id: transacao.id || `mov-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` });
    localStorage.setItem(KEYS.historico, JSON.stringify(atual));
    notificar('historico');
    return atual;
  }

  async function inicializarHistorico() {
    try {
      if (localStorage.getItem(KEYS.historico) !== null) return;
      const resposta = await fetch('./data/historico.json');
      if (!resposta.ok) throw new Error('Não foi possível carregar o histórico de demonstração.');
      const dados = await resposta.json();
      localStorage.setItem(KEYS.historico, JSON.stringify(Array.isArray(dados) ? dados : []));
      notificar('historico');
    } catch (erro) {
      console.warn('Histórico inicial não carregado; iniciando sem movimentações.', erro);
      if (localStorage.getItem(KEYS.historico) === null) localStorage.setItem(KEYS.historico, '[]');
    }
  }

  window.EcoSPStore = { getSaldo, setSaldo, getHistorico, adicionarTransacao, inicializarHistorico, KEYS };
  getSaldo();
  inicializarHistorico();

  window.addEventListener('storage', (evento) => {
    if (Object.values(KEYS).includes(evento.key)) notificar('storage');
  });
})();
