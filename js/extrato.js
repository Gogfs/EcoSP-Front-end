/* Extrato de pontos consultado diretamente no back-end pelo e-mail do cidadão. */
(function () {
  'use strict';

  const formato = valor => Number(valor || 0).toLocaleString('pt-BR');
  const escapar = valor => String(valor ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function exibirFeedback(mensagem, tipo = '') {
    const feedback = document.getElementById('extrato-email-feedback');
    if (!feedback) return;
    feedback.textContent = mensagem;
    feedback.className = `extrato-email-feedback${tipo ? ` ${tipo}` : ''}`;
  }

  function formatarData(data) {
    if (!data) return '—';
    const partes = String(data).slice(0, 10).split('-');
    return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : data;
  }

  function renderizarHistorico(historico) {
    const corpo = document.getElementById('historico-corpo');
    if (!corpo) return;

    if (!Array.isArray(historico) || historico.length === 0) {
      corpo.innerHTML = '<tr><td colspan="6" class="historico-vazio">Nenhuma movimentação encontrada para este e-mail.</td></tr>';
      return;
    }

    corpo.innerHTML = historico.map(item => {
      const pontos = Number(item.ecopoints_earned) || 0;
      const status = String(item.status || 'Registrado');
      const tipoSaida = status.toLowerCase() === 'resgatado' || pontos < 0;
      const classe = tipoSaida ? 'pontos-saida' : 'pontos-entrada';
      return `<tr>
        <td>${escapar(formatarData(item.scheduled_date))}</td>
        <td>${escapar(item.ecopoint_name || item.protocol || '—')}</td>
        <td>${escapar(item.category_name || '—')}</td>
        <td>${escapar(item.weight_kg == null ? '—' : `${formatoDecimal(item.weight_kg)} kg`)}</td>
        <td class="${classe}">${pontos > 0 ? '+' : ''}${formato(pontos)} pts</td>
        <td><span class="status-historico">${escapar(status)}</span></td>
      </tr>`;
    }).join('');
  }

  function formatoDecimal(valor) {
    return Number(valor).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  // Aplica no estado e na tela os dados do cidadão vindos do banco
  function aplicarDados(email, dados, resgatado) {
    const total = Number(dados?.total_ecopoints);
    if (!dados || !Number.isFinite(total)) {
      throw new Error('A resposta recebida do servidor está em um formato inesperado.');
    }

    const saldo = Math.max(0, total - (Number(resgatado) || 0));
    window.EcoSPStore.setCidadao({ email, nome: dados.citizen_name, saldo });
    renderizarHistorico(dados.history || []);

    const nome = dados.citizen_name ? ` Olá, ${dados.citizen_name}!` : '';
    exibirFeedback(`${nome} Encontramos ${Number(dados.schedules_count) || 0} movimentação(ões) vinculada(s) a este e-mail.`, 'sucesso');
  }

  // Restaura o cidadão guardado na sessão do PHP após atualizar a página
  async function restaurarSessao() {
    try {
      if (!window.EcoSPApi?.session) return;
      const sessao = await window.EcoSPApi.session.get();
      if (!sessao?.logged || !sessao.email) return;

      const campoEmail = document.getElementById('extrato-email');
      if (campoEmail) campoEmail.value = sessao.email;

      const dados = await window.EcoSPApi.citizens.getByEmail(sessao.email);
      aplicarDados(sessao.email, dados, Number(sessao.redeemed) || 0);
    } catch (erro) {
      console.warn('[EcoSP] Não foi possível restaurar a sessão:', erro);
      limparResultado();
    }
  }

  function limparResultado() {
    window.EcoSPStore?.limparCidadao();
    renderizarHistorico([]);
  }

  // Impactos demonstrativos: só são exibidos depois que um e-mail é consultado.
  const IMPACTO = { co2: '18,5', agua: '340', energia: '42', arvores: '3' };

  function definirTexto(id, texto) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.textContent = texto;
  }

  function definirVisivel(id, visivel) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.style.visibility = visivel ? '' : 'hidden';
  }

  // Atualiza Início e Extrato a partir do saldo do cidadão consultado (ou traços, sem e-mail).
  function atualizarPainel() {
    const store = window.EcoSPStore;
    if (!store) return;
    const cidadao = store.getCidadao();
    const logado = cidadao !== null;
    const saldo = logado ? cidadao.saldo : null;
    const nivel = logado ? store.calcularNivel(saldo) : null;
    const percentual = logado ? store.calcularPercentualMeta(saldo) : 0;
    const percentualTexto = logado ? `${percentual}%` : '—';
    const saldoTexto = logado ? formato(saldo) : '—';
    const rotuloNivel = nivel === 'Ouro' ? `☀️ Cidadão Sustentável • Nível ${nivel}` : `☀️ Nível ${nivel || '—'}`;

    // Saldo
    definirTexto('home-saldo', saldoTexto);
    definirTexto('extrato-saldo', saldoTexto);

    // Nível
    definirTexto('home-nivel', rotuloNivel);
    definirTexto('extrato-nivel', rotuloNivel);
    definirVisivel('home-nivel', logado);
    definirVisivel('extrato-nivel', logado);

    // Meta mensal (1500 pts = 100%)
    definirTexto('home-meta-percentual', percentualTexto);
    definirTexto('extrato-meta-percentual', percentualTexto);
    ['home-progress-bar', 'extrato-progress-bar'].forEach(id => {
      const barra = document.getElementById(id);
      if (!barra) return;
      barra.setAttribute('aria-valuenow', String(percentual));
      const preenchimento = barra.firstElementChild;
      if (preenchimento) preenchimento.style.width = `${percentual}%`;
    });

    // Impactos
    definirTexto('home-impacto-co2', logado ? IMPACTO.co2 : '—');
    definirTexto('home-impacto-agua', logado ? IMPACTO.agua : '—');
    definirTexto('home-impacto-energia', logado ? IMPACTO.energia : '—');
    definirTexto('home-impacto-arvores', logado ? IMPACTO.arvores : '—');
    definirTexto('extrato-impacto-co2', logado ? `${IMPACTO.co2} kg` : '—');
    definirTexto('extrato-impacto-agua', logado ? `${IMPACTO.agua} L` : '—');
    definirTexto('extrato-impacto-energia', logado ? `${IMPACTO.energia} kWh` : '—');
    definirTexto('extrato-impacto-arvores', logado ? IMPACTO.arvores : '—');
  }

  async function consultarExtrato(evento) {
    evento.preventDefault();
    const campoEmail = document.getElementById('extrato-email');
    const botao = document.getElementById('extrato-email-submit');
    const email = campoEmail?.value.trim();

    exibirFeedback('');
    if (!email || !campoEmail.checkValidity()) {
      campoEmail?.focus();
      exibirFeedback('Informe um endereço de e-mail válido.', 'erro');
      return;
    }

    if (!window.EcoSPApi?.citizens?.getByEmail) {
      exibirFeedback('Não foi possível iniciar a consulta. Verifique a integração com a API.', 'erro');
      return;
    }

    botao.disabled = true;
    botao.classList.add('carregando');
    botao.innerHTML = '<span class="extrato-spinner" aria-hidden="true"></span> Consultando...';
    exibirFeedback('Buscando seus dados no banco de dados...', 'carregando');

    try {
      const dados = await window.EcoSPApi.citizens.getByEmail(email);
      // Registra o e-mail na sessão do PHP e recupera os pontos já resgatados
      let resgatado = 0;
      try {
        const sessao = await window.EcoSPApi.session.set(email, dados?.citizen_name);
        resgatado = Number(sessao?.redeemed) || 0;
      } catch (erroSessao) {
        console.warn('[EcoSP] Não foi possível registrar a sessão:', erroSessao);
      }

      aplicarDados(email, dados, resgatado);
    } catch (erro) {
      console.error('[EcoSP] Erro ao consultar extrato:', erro);
      limparResultado();
      if (erro.status === 404 || erro.status === 422) {
        window.EcoSPApi?.session?.clear().catch(() => {});
      }
      if (erro.status === 404) {
        exibirFeedback('Não encontramos descartes cadastrados com esse e-mail.', 'erro');
      } else if (erro.status === 422) {
        exibirFeedback('O e-mail informado não é válido. Confira e tente novamente.', 'erro');
      } else {
        exibirFeedback(erro.message || 'Não foi possível consultar o extrato. Tente novamente.', 'erro');
      }
    } finally {
      botao.disabled = false;
      botao.classList.remove('carregando');
      botao.innerHTML = 'Consultar extrato <span aria-hidden="true">→</span>';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    atualizarPainel();
    restaurarSessao();
    const corpo = document.getElementById('historico-corpo');
    if (corpo) corpo.innerHTML = '<tr><td colspan="6" class="historico-vazio">Informe seu e-mail acima para consultar suas movimentações.</td></tr>';
    document.getElementById('extrato-email-form')?.addEventListener('submit', consultarExtrato);
  });

  window.addEventListener('ecosp:atualizado', atualizarPainel);
})();
