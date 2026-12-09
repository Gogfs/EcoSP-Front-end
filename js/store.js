/* Estado compartilhado da aplicação EcoSP. As telas não devem manter saldos separados. */
(function () {
  'use strict';
  const KEYS = { saldo: 'ecosp_saldo', historico: 'ecosp_historico' };
  // Meta mensal fixa: 1500 pontos equivalem a 100% da barra.
  const META_PONTOS = 1500;
  // Cidadão consultado pelo e-mail (dados vindos do banco). Fica só em memória.
  let cidadao = null;

  function lerJSON(chave, fallback) {
    try {
      const valor = localStorage.getItem(chave);
      return valor === null ? fallback : JSON.parse(valor);
    } catch (erro) {
      console.warn(`Não foi possível ler ${chave} do armazenamento local.`, erro);
      return fallback;
    }
  }

  // Saldo do cidadão consultado pelo e-mail. Retorna null enquanto nenhum e-mail foi consultado.
  function getSaldo() {
    return cidadao ? cidadao.saldo : null;
  }

  function getCidadao() {
    return cidadao ? { ...cidadao } : null;
  }

  function setCidadao(dados) {
    const saldo = Number(dados?.saldo);
    if (!Number.isFinite(saldo)) throw new Error('Saldo inválido.');
    cidadao = { email: dados.email || '', nome: dados.nome || '', saldo: Math.max(0, Math.floor(saldo)) };
    notificar('cidadao');
    return getCidadao();
  }

  function limparCidadao() {
    cidadao = null;
    notificar('cidadao');
  }

  // Nível conforme o saldo: 0–499 Bronze, 500–1099 Prata, 1100 em diante Ouro.
  function calcularNivel(saldo) {
    const pontos = Number(saldo);
    if (!Number.isFinite(pontos)) return null;
    if (pontos >= 1100) return 'Ouro';
    if (pontos >= 500) return 'Prata';
    return 'Bronze';
  }

  // Percentual do saldo em relação à meta fixa (limitado a 100%).
  function calcularPercentualMeta(saldo) {
    const pontos = Number(saldo);
    if (!Number.isFinite(pontos)) return null;
    return Math.min(100, Math.max(0, Math.round((pontos / META_PONTOS) * 100)));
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
    if (!cidadao) throw new Error('Consulte um e-mail antes de alterar o saldo.');
    if (!Number.isFinite(valor) || valor < 0) throw new Error('Saldo inválido.');
    cidadao.saldo = Math.floor(valor);
    notificar('saldo');
    return cidadao.saldo;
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

  window.EcoSPStore = {
    getSaldo, setSaldo, getCidadao, setCidadao, limparCidadao, calcularNivel, calcularPercentualMeta,
    getHistorico, adicionarTransacao, inicializarHistorico, KEYS, META_PONTOS
  };
  inicializarHistorico();

  window.addEventListener('storage', (evento) => {
    if (Object.values(KEYS).includes(evento.key)) notificar('storage');
  });
})();
