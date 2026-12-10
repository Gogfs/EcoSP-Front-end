(function () {

  'use strict';

  // Referência aos elementos HTML
  const api = window.EcoSPApi;

  // Formulários
  const formAgendamento = document.getElementById('form-agendamento');
  const formFoto = document.getElementById('form-foto');

  // Etapas
  const etapaAgendamento = document.getElementById('agendamento');
  const etapaFoto = document.getElementById('enviar-foto');

  // Campos do agendamento
  const campoNome = document.getElementById('citizenName');
  const campoEmail = document.getElementById('citizenEmail');
  const campoEcoponto = document.getElementById('ecopointId');
  const campoCategoria = document.getElementById('categoryId');
  const campoPeso = document.getElementById('weightKg');
  const campoData = document.getElementById('scheduledDate');

  // Campos da fotografia
  const campoProtocolo = document.getElementById('uploadProtocol');
  const campoFoto = document.getElementById('uploadPhoto');

  // Áreas de feedback
  const feedbackAgendamento = document.getElementById('agendamentoFeedback');
  const feedbackFoto = document.getElementById('uploadFeedback');

  // Botões
  const botaoVoltar = document.getElementById('voltar-agendamento');


  // Verificação dos emlementos e da API

  if (!formAgendamento || !formFoto || !etapaAgendamento || !etapaFoto) {
    console.error('Elementos do formulário não encontrados.');
    return;
  }


  if (!api) {
    console.error('EcoSPApi não encontrada. Verifique a ordem dos scripts no index.html.');
    return;
  }


  // Controle do estado do formulário

  // Guarda os dados retornados pelo servidor
  let agendamentoAtual = null;

  // Controla o estado do envio da fotografia
  let envioConcluido = false;


  // Funções auxiliares

  // Retorna a data atual no formato AAAA-MM-DD
  function dataLocalISO() {
    const agora = new Date();
    const ano = agora.getFullYear();

    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const dia = String(agora.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }


  // Impede o agendamento em datas anteriores à atual
  campoData.min = dataLocalISO();

  // Exibe mensagens no formulário
  function mostrarFeedback(elemento, mensagem, erro = false) {
    if (!elemento) return;

    elemento.textContent = mensagem;
    elemento.classList.toggle('is-error', erro);
    elemento.hidden = false;
  }


  // Limpa mensagens anteriores
  function limparFeedback(elemento) {
    if (!elemento) return;

    elemento.textContent = '';
    elemento.classList.remove('is-error');
    elemento.hidden = true;
  }


  // Controla a exibição das duas etapas
  function abrirEtapa(numero) {
    const mostrarAgendamento = numero === 1;

    etapaAgendamento.hidden = !mostrarAgendamento;
    etapaFoto.hidden = mostrarAgendamento;

    if (mostrarAgendamento) {
      campoNome.focus({ preventScroll: true });
    } 
    else {
      campoProtocolo.focus({ preventScroll: true });
    }
  }

  // Preenche dinamicamente os campos SELECT
  function preencherSelect(select, itens, textoPadrao, obterRotulo) {
    select.replaceChildren(new Option(textoPadrao, ''));

    itens.forEach(item => {
      select.add(
        new Option(obterRotulo(item), String(item.id))
      );
    });
  }


  // Carregamento das categorias

  async function carregarCategorias() {
    campoCategoria.disabled = true;
    campoCategoria.replaceChildren(new Option('Carregando materiais...', ''));

    const categorias = await api.categories.list();

    if (!Array.isArray(categorias)) {
      throw new Error('A API de categorias retornou um formato inesperado.');
    }

    preencherSelect(
      campoCategoria,
      categorias,
      'Selecione o material',
      categoria => categoria.name
    );

    campoCategoria.disabled = false;
  }


  // Carregamento dos ecopontos
  async function carregarEcopontos(categoryId = '') {
    campoEcoponto.disabled = true;

    campoEcoponto.replaceChildren(new Option('Carregando ecopontos...', ''));

    try {
      // Define se a consulta terá filtro por categoria
      const filtros = categoryId ? { category_id: categoryId } : {};

      // Consulta o back-end
      const ecopontos = await api.ecopoints.list(filtros);

      if (!Array.isArray(ecopontos)) {
        throw new Error('A API de ecopontos retornou um formato inesperado.');
      }

      // Preenche o campo com os registros recebidos
      preencherSelect(
        campoEcoponto,
        ecopontos,

        ecopontos.length > 0 ? 'Selecione um ecoponto' : 'Nenhum ecoponto disponível para este material',

        ecoponto => {
          const bairro = ecoponto.neighborhood ? ` — ${ecoponto.neighborhood}` : '';
          return `${ecoponto.name}${bairro}`;
        }
      );

      campoEcoponto.disabled = ecopontos.length === 0;
    } 
    catch (erro) {
      campoEcoponto.replaceChildren(new Option('Erro ao carregar ecopontos', ''));

      campoEcoponto.disabled = true;
      throw erro;
    }
  }


  //Inicialização do formulário
  async function inicializarFormulario() {
    try {
      limparFeedback(feedbackAgendamento);

      // Primeiro carrega os materiais
      await carregarCategorias();

      // Depois carrega os ecopontos
      await carregarEcopontos();

      console.info('Formulário EcoSP conectado ao back-end.');

    } 
    catch (erro) {
      console.error('Erro ao inicializar o formulário:', erro);

      mostrarFeedback(feedbackAgendamento, `${erro.message} Verifique a conexão com o servidor.`,true);
    }
  }


 // Filtro de ecopontos por material

  campoCategoria.addEventListener('change', async function () {
    limparFeedback(feedbackAgendamento);

    try {
      await carregarEcopontos(campoCategoria.value);
    } 
    catch (erro) {
      mostrarFeedback(feedbackAgendamento, erro.message, true);
    }
  });


  // Volta ao Passo 1 de 2 mantendo os dados já preenchidos
  if (botaoVoltar) {
    botaoVoltar.addEventListener('click', function () {
      limparFeedback(feedbackAgendamento);
      abrirEtapa(1);
    });
  }

  // Envio do agendamento
  formAgendamento.addEventListener('submit', async function (evento) {
    evento.preventDefault();

    limparFeedback(feedbackAgendamento);
    
    // Valida os campos obrigatórios do HTML
    if (!formAgendamento.reportValidity()) {
      return;
    }

    // Verifica se a data não é anterior à data atual
    if (campoData.value < dataLocalISO()) {
      campoData.setCustomValidity(
        'Escolha hoje ou uma data futura.'
      );

      campoData.reportValidity();
      campoData.setCustomValidity('');
      return;
    }


    // Limita o peso informado a 200 kg
    if (Number(campoPeso.value) > 200) {
      campoPeso.setCustomValidity('O peso máximo permitido é de 200 kg.');
      campoPeso.reportValidity();
      campoPeso.setCustomValidity('');
      return;
    }

    // Captura o botão de envio
    const botaoEnviar = formAgendamento.querySelector(
      'button[type="submit"]'
    );

    const textoOriginal = botaoEnviar.textContent;

    // Impede múltiplos envios simultâneos
    botaoEnviar.disabled = true;
    botaoEnviar.textContent = 'Enviando agendamento...';


    // Organiza os dados no formato esperado pelo PHP
    const dados = {
      citizen_name: campoNome.value.trim(),
      citizen_email: campoEmail.value.trim(),
      ecopoint_id: Number(campoEcoponto.value),
      category_id: Number(campoCategoria.value),
      weight_kg: Number(campoPeso.value),
      scheduled_date: campoData.value
    };

    try {
      // Envia os dados ao endpoint PHP
      const resposta = await api.schedules.create(dados);

      // Obtém os dados do agendamento retornados pelo servidor
      const agendamento = resposta.agendamento;

      if (!agendamento || !agendamento.protocol) {
        throw new Error('O servidor não retornou o protocolo do agendamento.');
      }

      // Guarda os dados retornados pelo back-end
      agendamentoAtual = agendamento;
      envioConcluido = false;

      // Preenche o protocolo gerado pelo PHP
      campoProtocolo.value = agendamento.protocol;

      // Armazena o e-mail para futuras consultas no Extrato
      try {
        localStorage.setItem('ecosp_citizen_email', dados.citizen_email);

        localStorage.setItem('ecosp_ultimo_protocolo', agendamento.protocol);
      } 
      catch (erroStorage) {
        console.warn('Não foi possível salvar os dados no navegador.', erroStorage);
      }

      // Limpa o feedback anterior da segunda etapa
      limparFeedback(feedbackFoto);

      // Reinicia o formulário da foto para um novo envio
      formFoto.reset();
      campoProtocolo.value = agendamento.protocol;
      const botaoFoto = formFoto.querySelector('button[type="submit"]');
      if (botaoFoto) {
        botaoFoto.disabled = false;
        botaoFoto.textContent = 'Enviar foto';
      }

      // Mantém o botão Voltar disponível para retornar ao Passo 1
      if (botaoVoltar) {
        botaoVoltar.hidden = false;
      }

      // Avança para o envio da fotografia
      abrirEtapa(2);

      // Exibe a confirmação do agendamento
      mostrarFeedback(
        feedbackFoto,
        `${resposta.mensagem || 'Agendamento realizado com sucesso.'} 
                Protocolo: ${agendamento.protocol}. 
                Pontuação estimada: ${agendamento.ecopoints_earned} EcoPoints. 
                Agora envie a fotografia do resíduo.`,

        false
      );

    } 
    catch (erro) {
      console.error('Erro ao realizar agendamento:', erro);

      mostrarFeedback(feedbackAgendamento, erro.message || 'Não foi possível realizar o agendamento.', true);
    } 
    finally {
      // Libera o botão após a resposta do servidor
      botaoEnviar.disabled = false;
      botaoEnviar.textContent = textoOriginal;
    }
  });

  // Envio da foto
  formFoto.addEventListener('submit', async function (evento) {
    evento.preventDefault();

    limparFeedback(feedbackFoto);

    // Verifica os campos obrigatórios do formulário
    if (!formFoto.reportValidity()) {
      return;
    }

    // Verifica se existe um agendamento registrado
    if (!agendamentoAtual || !campoProtocolo.value) {
      mostrarFeedback(feedbackFoto, 'Agendamento não encontrado. Realize o agendamento novamente.', true);
      return;
    }

    // Obtém a fotografia selecionada
    const arquivo = campoFoto.files[0];
    if (!arquivo) {
      mostrarFeedback(feedbackFoto,'Selecione uma fotografia antes de continuar.', true);
      return;
    }

    // Captura o botão de envio
    const botaoEnviar = formFoto.querySelector('button[type="submit"]');
    const textoOriginal = botaoEnviar.textContent;

    botaoEnviar.disabled = true;
    botaoEnviar.textContent = 'Enviando fotografia...';

    try {
      // Cria o objeto FormData
      const dadosFoto = new FormData();

      // Adiciona o protocolo do agendamento
      dadosFoto.append('protocol', campoProtocolo.value);

      // Adiciona o arquivo original
      dadosFoto.append('photo', arquivo);

      // Envia a fotografia ao PHP
      const resposta = await api.schedules.uploadPhoto(dadosFoto);


      // Marca o envio como concluído
      envioConcluido = true;

      // Obtém a mensagem retornada pelo servidor
      const mensagem = resposta.message || resposta.mensagem || 'Fotografia enviada com sucesso!';

      // Exibe a confirmação
      mostrarFeedback(feedbackFoto, mensagem, false);

      // Impede um novo envio acidental
      botaoEnviar.disabled = true;
      botaoEnviar.textContent = 'Fotografia enviada ✓';


      console.info('Fotografia vinculada ao agendamento:', resposta.protocol);

      // Após exibir a confirmação, limpa o formulário e volta para a página de Início
      setTimeout(() => {
        formAgendamento.reset();
        formFoto.reset();
        agendamentoAtual = null;
        limparFeedback(feedbackFoto);
        abrirEtapa(1);
        window.EcoSPNavigation?.abrirTela('tela-inicio');
      }, 2000);
    } 
    catch (erro) {
      console.error('Erro ao enviar fotografia:', erro);

      mostrarFeedback(feedbackFoto, erro.message || 'Não foi possível enviar a fotografia.', true);

      // Permite tentar novamente
      botaoEnviar.disabled = false;
      botaoEnviar.textContent = textoOriginal;
    }

  });

  // Inicialização do formulário
  inicializarFormulario();
})();
