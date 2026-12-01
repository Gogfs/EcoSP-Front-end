const LABELS_MATERIAIS = {
  plastico: 'Plásticos',
  papel: 'Papéis',
  metal: 'Metais',
  vidro: 'Vidro',
  eletronicos: 'Eletrônicos'
};

const ECOPONTOS_FALLBACK = [
  {
    id: 1,
    nome: 'Ecoponto Pinheiros',
    zona: 'Zona Oeste',
    status: 'Aberto agora',
    endereco: 'Praça Victor Civita, 100 - Pinheiros',
    horario: 'Seg a Sáb: 06h às 22h | Dom: 06h às 18h',
    materiais: ['plastico', 'papel', 'metal', 'vidro', 'eletronicos']
  },
  {
    id: 2,
    nome: 'Ecoponto Vila Mariana',
    zona: 'Zona Sul',
    status: 'Aberto agora',
    endereco: 'Rua Maurício Francisco Klabin, 37 - Vila Mariana',
    horario: 'Seg a Sáb: 06h às 22h | Dom: 06h às 18h',
    materiais: ['plastico', 'papel', 'metal', 'vidro']
  },
  {
    id: 3,
    nome: 'Ecoponto Tatuapé',
    zona: 'Zona Leste',
    status: 'Aberto agora',
    endereco: 'Av. Salim Farah Maluf, 179 - Tatuapé',
    horario: 'Seg a Sáb: 06h às 22h',
    materiais: ['plastico', 'papel', 'metal', 'eletronicos']
  },
  {
    id: 4,
    nome: 'Ecoponto Santana',
    zona: 'Zona Norte',
    status: 'Aberto agora',
    endereco: 'Av. Zaki Narchi, 360 - Carandiru',
    horario: 'Seg a Sáb: 06h às 22h | Dom: 06h às 18h',
    materiais: ['plastico', 'papel', 'vidro']
  },
  {
    id: 5,
    nome: 'Ecoponto Bela Vista',
    zona: 'Zona Central',
    status: 'Aberto agora',
    endereco: 'Rua Jaceguai, 67 - Bela Vista',
    horario: 'Seg a Sáb: 07h às 20h',
    materiais: ['papel', 'metal', 'eletronicos']
  },
  {
    id: 6,
    nome: 'Ecoponto Butantã',
    zona: 'Zona Oeste',
    status: 'Aberto agora',
    endereco: 'Av. Corifeu de Azevedo Marques, 2000 - Butantã',
    horario: 'Seg a Sáb: 06h às 22h | Dom: 06h às 18h',
    materiais: ['plastico', 'vidro', 'eletronicos']
  }
];

let listaEcopontos = [];

async function carregarEcopontos() {
  try {
    const response = await fetch('./data/ecopontos.json');
    if (!response.ok) throw new Error('Falha ao carregar JSON');
    listaEcopontos = await response.json();
  } catch {
    listaEcopontos = ECOPONTOS_FALLBACK;
  }

  renderizarEcopontos(listaEcopontos);
  configurarFiltrosEcopontos();
}

function renderizarEcopontos(dados) {
  const container = document.getElementById('lista-ecopontos');
  if (!container) return;

  if (!dados.length) {
    container.innerHTML = '<div class="ecopontos-vazio">Nenhum ecoponto encontrado para o material selecionado.</div>';
    return;
  }

  container.innerHTML = dados.map(ponto => `
    <article class="ecoponto-card" tabindex="0">
      <div>
        <div class="ecoponto-topo">
          <span class="badge-zona">${ponto.zona}</span>
          <span class="status-aberto">${ponto.status}</span>
        </div>

        <h2 class="ecoponto-nome">${ponto.nome}</h2>

        <p class="ecoponto-info">
          <span aria-hidden="true">📍</span>
          <span>${ponto.endereco}</span>
        </p>

        <p class="ecoponto-info">
          <span aria-hidden="true">🕒</span>
          <span>${ponto.horario}</span>
        </p>
      </div>

      <div class="materiais-lista" aria-label="Materiais aceitos">
        ${ponto.materiais.map(mat => `
          <span class="tag-material ${mat}">${LABELS_MATERIAIS[mat] || mat}</span>
        `).join('')}
      </div>
    </article>
  `).join('');
}

function configurarFiltrosEcopontos() {
  const botoes = document.querySelectorAll('.filtro-btn');

  botoes.forEach(botao => {
    botao.addEventListener('click', () => {
      botoes.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
      });

      botao.classList.add('active');
      botao.setAttribute('aria-pressed', 'true');

      const material = botao.dataset.material;

      if (material === 'todos') {
        renderizarEcopontos(listaEcopontos);
      } else {
        const filtrados = listaEcopontos.filter(ponto =>
          ponto.materiais.includes(material)
        );
        renderizarEcopontos(filtrados);
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', carregarEcopontos);