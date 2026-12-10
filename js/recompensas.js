const RECOMPENSAS_FALLBACK = [
  { id: 1, icone: '🏛️', categoria: 'Tributo Municipal', titulo: 'Desconto IPTU Verde 5%', descricao: 'Abatimento direto de 5% no valor anual do IPTU residencial na cidade de São Paulo.', pontos: 800 },
  { id: 2, icone: '🚌', categoria: 'Mobilidade', titulo: 'Bilhete Único SPTrans R$ 20', descricao: 'Crédito de R$ 20,00 recarregado no seu cartão Bilhete Único.', pontos: 400 },
  { id: 3, icone: '🥬', categoria: 'Alimentação', titulo: 'Voucher Feira Orgânica R$ 30', descricao: 'Vale-compras para produtos orgânicos em feiras municipais credenciadas.', pontos: 350 },
  { id: 4, icone: '🌱', categoria: 'Meio Ambiente', titulo: 'Muda de Árvore Nativa', descricao: 'Retire uma muda de árvore nativa em ponto municipal participante.', pontos: 150 },
  { id: 5, icone: '♻️', categoria: 'Casa Sustentável', titulo: 'Kit Composteira Doméstica', descricao: 'Composteira doméstica com caixas empilháveis e manual de compostagem urbana.', pontos: 1500 },
  { id: 6, icone: '🛍️', categoria: 'Brinde EcoSP', titulo: 'Ecobag Oficial EcoSP', descricao: 'Sacola retornável produzida em algodão reciclado com estampa exclusiva.', pontos: 250 }
];
let listaRecompensas = [];

function pontosFmt(valor) { return `${Number(valor).toLocaleString('pt-BR')} pts`; }
function escaparRecompensa(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function gerarCodigoVoucher() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bloco = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `ECOSP-${bloco()}-${bloco()}`;
}
function atualizarSaldoRecompensas() {
  const saldo = window.EcoSPStore.getSaldo();
  const elemento = document.getElementById('saldo-usuario-recompensas');
  if (elemento) elemento.textContent = saldo === null ? '—' : pontosFmt(saldo);
}
function exibirAlertaSemEmail() {
  const alerta = document.getElementById('alerta-resgate');
  const texto = document.getElementById('alerta-resgate-texto');
  if (!alerta || !texto) return;
  texto.textContent = 'Consulte seu e-mail na tela Extrato de Pontos para carregar seu saldo e resgatar recompensas.';
  alerta.classList.remove('hidden');
  alerta.classList.add('erro');
  alerta.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function exibirAlertaSaldoInsuficiente(recompensa) {
  const faltam = recompensa.pontos - window.EcoSPStore.getSaldo();
  const alerta = document.getElementById('alerta-resgate');
  const texto = document.getElementById('alerta-resgate-texto');
  if (!alerta || !texto) return;
  texto.textContent = `Saldo insuficiente para "${recompensa.titulo}". Faltam ${pontosFmt(faltam)} para conquistar este benefício.`;
  alerta.classList.remove('hidden');
  alerta.classList.add('erro');
  alerta.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function ocultarAlertaResgate() { document.getElementById('alerta-resgate')?.classList.add('hidden'); }
function exibirModalVoucher(recompensa, codigo, saldo) {
  document.getElementById('voucher-recompensa-nome').textContent = `Você resgatou "${recompensa.titulo}" por ${pontosFmt(recompensa.pontos)}.`;
  document.getElementById('voucher-codigo').textContent = codigo;
  document.getElementById('voucher-saldo-restante').textContent = `Saldo restante: ${pontosFmt(saldo)} • Débito registrado no extrato.`;
  document.getElementById('modal-voucher')?.classList.remove('hidden');
}
function fecharModalVoucher() { document.getElementById('modal-voucher')?.classList.add('hidden'); }

async function carregarRecompensas() {
  try {
    const response = await fetch('./data/recompensas.json');
    if (!response.ok) throw new Error('Falha ao carregar recompensas.json');
    const dados = await response.json();
    if (!Array.isArray(dados)) throw new Error('Formato inválido de recompensas.json');
    listaRecompensas = dados;
  } catch (erro) {
    console.warn('Usando catálogo local de recompensas.', erro);
    listaRecompensas = RECOMPENSAS_FALLBACK;
  }
  renderizarRecompensas();
  atualizarSaldoRecompensas();
}

function renderizarRecompensas() {
  const container = document.getElementById('lista-recompensas');
  if (!container) return;
  const saldoAtual = window.EcoSPStore.getSaldo();
  container.innerHTML = listaRecompensas.map(item => `
    <article class="recompensa-card" tabindex="0">
      <div>
        <div class="recompensa-topo"><span class="recompensa-icone" aria-hidden="true">${escaparRecompensa(item.icone)}</span><span class="recompensa-categoria">${escaparRecompensa(item.categoria)}</span></div>
        <h2 class="recompensa-titulo">${escaparRecompensa(item.titulo)}</h2>
        <p class="recompensa-descricao">${escaparRecompensa(item.descricao)}</p>
      </div>
      <div class="recompensa-footer">
        <strong class="recompensa-custo">${pontosFmt(item.pontos)}</strong>
        <button type="button" class="btn-resgatar ${saldoAtual === null || saldoAtual < item.pontos ? 'saldo-baixo' : ''}" data-id="${Number(item.id)}" aria-label="Resgatar ${escaparRecompensa(item.titulo)} por ${Number(item.pontos)} pontos">Resgatar</button>
      </div>
    </article>
  `).join('');
}

function exibirErroResgate(mensagem) {
  const alerta = document.getElementById('alerta-resgate');
  const texto = document.getElementById('alerta-resgate-texto');
  if (!alerta || !texto) return;
  texto.textContent = mensagem;
  alerta.classList.remove('hidden');
  alerta.classList.add('erro');
  alerta.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

let resgateEmAndamento = false;

async function realizarResgate(id) {
  if (resgateEmAndamento) return;
  const recompensa = listaRecompensas.find(item => Number(item.id) === Number(id));
  if (!recompensa) return;
  const saldoAtual = window.EcoSPStore.getSaldo();
  if (saldoAtual === null) { exibirAlertaSemEmail(); return; }
  if (saldoAtual < Number(recompensa.pontos)) { exibirAlertaSaldoInsuficiente(recompensa); return; }

  ocultarAlertaResgate();

  // O resgate é registrado na sessão do PHP para continuar valendo se a página for atualizada
  resgateEmAndamento = true;
  try {
    await window.EcoSPApi.session.redeem(Number(recompensa.pontos), window.EcoSPStore.getCidadao()?.email);
  } catch (erro) {
    exibirErroResgate(erro.message || 'Não foi possível concluir o resgate. Tente novamente.');
    return;
  } finally {
    resgateEmAndamento = false;
  }

  const novoSaldo = window.EcoSPStore.setSaldo(saldoAtual - Number(recompensa.pontos));
  const codigo = gerarCodigoVoucher();
  const hoje = new Date().toLocaleDateString('pt-BR');
  window.EcoSPStore.adicionarTransacao({
    data: hoje, ecoponto: `Resgate: ${recompensa.titulo}`, material: `Voucher ${codigo}`,
    peso: '—', pontos: -Number(recompensa.pontos), status: 'Resgatado', tipo: 'saida', codigoVoucher: codigo
  });
  atualizarSaldoRecompensas();
  renderizarRecompensas();
  exibirModalVoucher(recompensa, codigo, novoSaldo);
}

document.addEventListener('DOMContentLoaded', () => {
  carregarRecompensas();
  document.getElementById('lista-recompensas')?.addEventListener('click', evento => {
    const botao = evento.target.closest('.btn-resgatar');
    if (botao) realizarResgate(botao.dataset.id);
  });
  document.getElementById('fechar-modal-voucher')?.addEventListener('click', fecharModalVoucher);
  document.getElementById('fechar-alerta-resgate')?.addEventListener('click', ocultarAlertaResgate);
  document.getElementById('modal-voucher')?.addEventListener('click', evento => { if (evento.target.id === 'modal-voucher') fecharModalVoucher(); });
  document.addEventListener('keydown', evento => { if (evento.key === 'Escape') fecharModalVoucher(); });
  document.getElementById('copiar-voucher')?.addEventListener('click', async evento => {
    const codigo = document.getElementById('voucher-codigo')?.textContent;
    if (!codigo) return;
    const botao = evento.currentTarget;
    try {
      await navigator.clipboard.writeText(codigo);
      botao.textContent = 'Copiado!';
    } catch (erro) {
      botao.textContent = 'Selecione o código';
    }
    setTimeout(() => { botao.textContent = 'Copiar Código'; }, 1400);
  });
});

window.addEventListener('ecosp:atualizado', () => {
  atualizarSaldoRecompensas();
  if (document.getElementById('lista-recompensas')) renderizarRecompensas();
});
