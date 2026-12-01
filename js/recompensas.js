const RECOMPENSAS_FALLBACK = [
  {
    id: 1,
    icone: '🏛️',
    categoria: 'Tributo Municipal',
    titulo: 'Desconto IPTU Verde 5%',
    descricao: 'Abatimento direto de 5% no valor anual do IPTU residencial na cidade de São Paulo.',
    pontos: 800
  },
  {
    id: 2,
    icone: '🚌',
    categoria: 'Mobilidade',
    titulo: 'Bilhete Único SPTrans R$ 20',
    descricao: 'Crédito de R$ 20,00 recarregado automaticamente no seu cartão Bilhete Único.',
    pontos: 400
  },
  {
    id: 3,
    icone: '🥬',
    categoria: 'Alimentação',
    titulo: 'Voucher Feira Orgânica R$ 30',
    descricao: 'Vale-compras de R$ 30,00 para produtos orgânicos em feiras municipais credenciadas.',
    pontos: 350
  },
  {
    id: 4,
    icone: '🌱',
    categoria: 'Meio Ambiente',
    titulo: 'Muda de Árvore Nativa',
    descricao: 'Retire uma muda certificada de Ipê Amarelo ou Pau-Brasil nos parques municipais.',
    pontos: 150
  },
  {
    id: 5,
    icone: '♻️',
    categoria: 'Casa Sustentável',
    titulo: 'Kit Composteira Doméstica',
    descricao: 'Composteira completa com 3 caixas empilháveis e manual de compostagem urbana.',
    pontos: 1500
  },
  {
    id: 6,
    icone: '🛍️',
    categoria: 'Brinde EcoSP',
    titulo: 'Ecobag Oficial EcoSP',
    descricao: 'Sacola retornável produzida em algodão 100% reciclado com estampa exclusiva.',
    pontos: 250
  }
];

let listaRecompensas = [];
let saldoUsuario = obterSaldoInicial();

function obterSaldoInicial() {
  const salvo = localStorage.getItem('ecosp_saldo');
  return salvo !== null && !Number.isNaN(Number(salvo)) ? Number(salvo) : 1250;
}

function formatarPontos(valor) {
  return `${Number(valor).toLocaleString('pt-BR')} pts`;
}

function atualizarExibicaoSaldo() {
  localStorage.setItem('ecosp_saldo', String(saldoUsuario));

  const elSaldo = document.getElementById('saldo-usuario-recompensas');
  if (elSaldo) {
    elSaldo.textContent = formatarPontos(saldoUsuario);
  }

  // Dispara evento global para sincronizar com a Tela 3 (Extrato de Pontos)
  window.dispatchEvent(new CustomEvent('ecosp:saldoAtualizado', {
    detail: { saldo: saldoUsuario }
  }));
}

function gerarCodigoVoucher() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bloco = () => Array.from({ length: 4 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
  return `ECOSP-${bloco()}-${bloco()}`;
}

function registrarSaidaNoExtrato(recompensa, codigoVoucher) {
  const historicoAtual = JSON.parse(localStorage.getItem('ecosp_historico') || '[]');
  const hoje = new Date().toLocaleDateString('pt-BR');

  historicoAtual.unshift({
    data: hoje,
    ecoponto: `Resgate: ${recompensa.titulo}`,
    material: `Voucher ${codigoVoucher}`,
    peso: '-',
    pontos: -recompensa.pontos,
    status: 'Resgatado',
    tipo: 'saida'
  });

  localStorage.setItem('ecosp_historico', JSON.stringify(historicoAtual));
}

function exibirAlertaSaldoInsuficiente(recompensa) {
  const faltam = recompensa.pontos - saldoUsuario;
  const alerta = document.getElementById('alerta-resgate');
  const texto = document.getElementById('alerta-resgate-texto');

  if (!alerta || !texto) return;

  texto.textContent = `Saldo insuficiente para "${recompensa.titulo}". Faltam ${formatarPontos(faltam)} para conquistar este benefício.`;
  alerta.classList.remove('hidden');
  alerta.classList.add('erro');
  alerta.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function ocultarAlerta() {
  const alerta = document.getElementById('alerta-resgate');
  if (alerta) alerta.classList.add('hidden');
}

function exibirModalVoucher(recompensa, codigo) {
  const modal = document.getElementById('modal-voucher');
  const elNome = document.getElementById('voucher-recompensa-nome');
  const elCodigo = document.getElementById('voucher-codigo');
  const elSaldo = document.getElementById('voucher-saldo-restante');

  if (elNome) elNome.textContent = `Você resgatou "${recompensa.titulo}" por ${formatarPontos(recompensa.pontos)}.`;
  if (elCodigo) elCodigo.textContent = codigo;
  if (elSaldo) elSaldo.textContent = `Saldo restante: ${formatarPontos(saldoUsuario)} • Débito registrado no extrato.`;

  if (modal) {
    modal.classList.remove('hidden');
  }
}

function fecharModalVoucher() {
  const modal = document.getElementById('modal-voucher');
  if (modal) modal.classList.add('hidden');
}

async function carregarRecompensas() {
  try {
    const response = await fetch('./data/recompensas.json');
    if (!response.ok) throw new Error('Falha ao carregar JSON');
    listaRecompensas = await response.json();
  } catch {
    listaRecompensas = RECOMPENSAS_FALLBACK;
  }

  atualizarExibicaoSaldo();
  renderizarRecompensas();
}

function renderizarRecompensas() {
  const container = document.getElementById('lista-recompensas');
  if (!container) return;

  container.innerHTML = listaRecompensas.map(item => {
    const saldoInsuficiente = saldoUsuario < item.pontos;

    return `
      <article class="recompensa-card" tabindex="0">
        <div>
          <div class="recompensa-topo">
            <span class="recompensa-icone" aria-hidden="true">${item.icone}</span>
            <span class="recompensa-categoria">${item.categoria}</span>
          </div>

          <h2 class="recompensa-titulo">${item.titulo}</h2>
          <p class="recompensa-descricao">${item.descricao}</p>
        </div>

        <div class="recompensa-footer">
          <strong class="recompensa-custo">${formatarPontos(item.pontos)}</strong>
          <button
            type="button"
            class="btn-resgatar ${saldoInsuficiente ? 'saldo-baixo' : ''}"
            data-id="${item.id}"
            aria-label="Resgatar ${item.titulo} por ${item.pontos} pontos"
          >
            Resgatar
          </button>
        </div>
      </article>
    `;
  }).join('');

  configurarBotoesResgate();
}

function configurarBotoesResgate() {
  const botoes = document.querySelectorAll('.btn-resgatar');

  botoes.forEach(botao => {
    botao.addEventListener('click', () => {
      const id = Number(botao.dataset.id);
      const recompensa = listaRecompensas.find(r => r.id === id);
      if (!recompensa) return;

      if (saldoUsuario < recompensa.pontos) {
        exibirAlertaSaldoInsuficiente(recompensa);
        return;
      }

      ocultarAlerta();

      // Debita saldo, registra no extrato e gera código único
      saldoUsuario -= recompensa.pontos;
      const codigo = gerarCodigoVoucher();
      registrarSaidaNoExtrato(recompensa, codigo);
      atualizarExibicaoSaldo();
      renderizarRecompensas();
      exibirModalVoucher(recompensa, codigo);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  carregarRecompensas();

  const btnFecharModal = document.getElementById('fechar-modal-voucher');
  const modal = document.getElementById('modal-voucher');
  const btnFecharAlerta = document.getElementById('fechar-alerta-resgate');
  const btnCopiar = document.getElementById('copiar-voucher');

  btnFecharModal?.addEventListener('click', fecharModalVoucher);
  btnFecharAlerta?.addEventListener('click', ocultarAlerta);

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) fecharModalVoucher();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fecharModalVoucher();
  });

  btnCopiar?.addEventListener('click', () => {
    const codigo = document.getElementById('voucher-codigo')?.textContent;
    if (!codigo) return;
    navigator.clipboard?.writeText(codigo);
    btnCopiar.textContent = 'Copiado!';
    setTimeout(() => { btnCopiar.textContent = 'Copiar Código'; }, 1200);
  });
});