(() => {
  'use strict';

  const LABELS_MATERIAIS = {
    plastico: 'Plásticos',
    papel: 'Papéis',
    metal: 'Metais',
    vidro: 'Vidro',
    eletronicos: 'Eletrônicos'
  };

  // Os slugs do banco estão no plural em algumas categorias.
  // Esta conversão mantém os filtros e as classes CSS já existentes.
  const SLUGS_PARA_FILTRO = {
    plasticos: 'plastico',
    papeis: 'papel',
    metais: 'metal',
    vidros: 'vidro',
    eletronicos: 'eletronicos'
  };

  let listaEcopontos = [];
  let filtroAtual = 'todos';

  function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[caractere]));
  }

  // Converte a resposta do banco para um formato simples de apresentar.
  function adaptarEcoponto(registro) {
    const categorias = Array.isArray(registro.accepted_categories)
      ? registro.accepted_categories
      : [];

    const materiais = categorias.map(categoria => ({
      id: Number(categoria.id),
      nome: categoria.name,
      slug: categoria.slug,
      filtro: SLUGS_PARA_FILTRO[categoria.slug] || categoria.slug,
      icone: categoria.icon_name
    }));

    return {
      id: Number(registro.id),
      nome: registro.name,
      endereco: registro.address,
      bairro: registro.neighborhood,
      horario: registro.operating_hours,
      telefone: registro.contact_phone,
      latitude: registro.latitude,
      longitude: registro.longitude,
      materiais
    };
  }

  async function carregarEcopontos() {
    const containerLista = document.getElementById('lista-ecopontos');
    const containerDestaques = document.getElementById('ecopontos-destaque');

    try {
      if (!window.EcoSPApi || !window.EcoSPApi.ecopoints) {
        throw new Error('A camada de comunicação com a API não foi carregada.');
      }

      // Uma única consulta alimenta tanto a página inicial quanto o catálogo.
      const resposta = await window.EcoSPApi.ecopoints.list();

      if (!Array.isArray(resposta)) {
        throw new Error('A API retornou um formato de ecopontos inválido.');
      }

      listaEcopontos = resposta
        .map(adaptarEcoponto)
        .sort((a, b) => a.id - b.id);

      renderizarDestaques();
      aplicarFiltroAtual();
    } catch (erro) {
      console.error('[EcoSP] Não foi possível carregar os ecopontos:', erro);

      const mensagem = escaparHTML(erro.message || 'Erro desconhecido ao carregar os ecopontos.');

      if (containerDestaques) {
        containerDestaques.innerHTML =
          `<p class="home-loading">Não foi possível carregar os ecopontos. ${mensagem}</p>`;
      }

      if (containerLista) {
        containerLista.innerHTML =
          `<div class="ecopontos-vazio">Não foi possível carregar os ecopontos. ${mensagem}</div>`;
      }
    }
  }

  function htmlMateriais(materiais) {
    if (!materiais.length) {
      return '<span class="tag-material">Nenhum material cadastrado</span>';
    }

    return materiais.map(material => {
      const classe = escaparHTML(material.filtro);
      const nome = escaparHTML(material.nome || LABELS_MATERIAIS[material.filtro] || material.slug);
      return `<span class="tag-material ${classe}">${nome}</span>`;
    }).join('');
  }

  // Dias da semana usados na leitura do horário de funcionamento (0 = domingo).
  const DIAS_SEMANA = { dom: 0, seg: 1, ter: 2, qua: 3, qui: 4, sex: 5, sab: 6 };
  const DIAS_INGLES = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const PADRAO_DIAS = 'seg|ter|qua|qui|sex|sab|dom';

  // Dia da semana e minutos do dia atuais no fuso de São Paulo.
  function agoraEmSaoPaulo() {
    const partes = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const valor = tipo => partes.find(parte => parte.type === tipo)?.value;
    return {
      dia: DIAS_INGLES[valor('weekday')],
      minutos: Number(valor('hour')) * 60 + Number(valor('minute'))
    };
  }

  // Lista os dias de um trecho do horário (ex.: "seg a sab", "dom"); sem dias, vale todos.
  function diasDoTrecho(texto) {
    const faixa = texto.match(new RegExp(`\\b(${PADRAO_DIAS})\\w*\\s*(?:a|ate|-)\\s*(${PADRAO_DIAS})`));
    if (faixa) {
      const dias = [];
      for (let d = DIAS_SEMANA[faixa[1]]; ; d = (d + 1) % 7) {
        dias.push(d);
        if (d === DIAS_SEMANA[faixa[2]]) break;
      }
      return dias;
    }
    const unico = texto.match(new RegExp(`\\b(${PADRAO_DIAS})`));
    return unico ? [DIAS_SEMANA[unico[1]]] : [0, 1, 2, 3, 4, 5, 6];
  }

  // Retorna true (aberto), false (fechado) ou null quando o horário não pode ser interpretado.
  function estaAberto(horario) {
    const texto = String(horario ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const agora = agoraEmSaoPaulo();
    let interpretado = false;

    if (/24\s*h(oras)?/.test(texto) && !/\d\s*h?\s*(-|as|a)\s*\d/.test(texto)) return true;

    for (const trecho of texto.split('|')) {
      const horas = trecho.match(/(\d{1,2})(?:[:h](\d{2}))?\s*h?\s*(?:-|as|a)\s*(\d{1,2})(?:[:h](\d{2}))?/);
      if (!horas) continue;
      interpretado = true;

      if (!diasDoTrecho(trecho.slice(0, horas.index)).includes(agora.dia)) continue;

      const inicio = Number(horas[1]) * 60 + Number(horas[2] || 0);
      const fim = Number(horas[3]) * 60 + Number(horas[4] || 0);
      const dentro = inicio <= fim
        ? agora.minutos >= inicio && agora.minutos < fim
        : agora.minutos >= inicio || agora.minutos < fim;
      if (dentro) return true;
    }

    return interpretado ? false : null;
  }

  function htmlFuncionamento(horario) {
    const aberto = estaAberto(horario);
    if (aberto === null) return '';
    return `<div class="ecopoint-topo"><span class="ecopoint-funcionamento ${aberto ? 'aberto' : 'fechado'}">${aberto ? 'Aberto' : 'Fechado'}</span></div>`;
  }

  function renderizarDestaques() {
    const container = document.getElementById('ecopontos-destaque');
    if (!container) return;

    // Os quatro primeiros são definidos pelo menor ID do banco.
    const destaques = listaEcopontos.slice(0, 4);

    if (!destaques.length) {
      container.innerHTML = '<p class="home-loading">Nenhum ecoponto cadastrado.</p>';
      return;
    }

    container.innerHTML = destaques.map(ponto => {
      const materiais = ponto.materiais
        .slice(0, 3)
        .map(material => escaparHTML(material.nome))
        .join(', ');

      return `
        <article class="ecopoint-card">
          ${htmlFuncionamento(ponto.horario)}
          <h3>${escaparHTML(ponto.nome)}</h3>
          <p>${escaparHTML(ponto.endereco)}${materiais ? ` · ${materiais}` : ''}</p>
          <span class="status">🕒 ${escaparHTML(ponto.horario)}</span>
        </article>
      `;
    }).join('');
  }

  function renderizarEcopontos(dados) {
    const container = document.getElementById('lista-ecopontos');
    if (!container) return;

    if (!dados.length) {
      container.innerHTML =
        '<div class="ecopontos-vazio">Nenhum ecoponto encontrado para o material selecionado.</div>';
      return;
    }

    container.innerHTML = dados.map(ponto => `
      <article class="ecoponto-card" tabindex="0">
        <div>
          <h2 class="ecoponto-nome">${escaparHTML(ponto.nome)}</h2>
          <p class="ecoponto-info">
            <span aria-hidden="true">📍</span>
            <span>${escaparHTML(ponto.endereco)} - ${escaparHTML(ponto.bairro)}</span>
          </p>
          <p class="ecoponto-info">
            <span aria-hidden="true">🕒</span>
            <span>${escaparHTML(ponto.horario)}</span>
          </p>
          ${ponto.telefone ? `
            <p class="ecoponto-info">
              <span aria-hidden="true">☎️</span>
              <span>${escaparHTML(ponto.telefone)}</span>
            </p>
          ` : ''}
        </div>
        <div class="materiais-lista" aria-label="Materiais aceitos">
          ${htmlMateriais(ponto.materiais)}
        </div>
      </article>
    `).join('');
  }

  function aplicarFiltroAtual() {
    const filtrados = filtroAtual === 'todos'
      ? listaEcopontos
      : listaEcopontos.filter(ponto =>
          ponto.materiais.some(material => material.filtro === filtroAtual)
        );

    renderizarEcopontos(filtrados);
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

        filtroAtual = botao.dataset.material || 'todos';
        aplicarFiltroAtual();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    configurarFiltrosEcopontos();
    carregarEcopontos();
  });
})();
