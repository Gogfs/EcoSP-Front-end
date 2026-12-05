/* Fluxo do formulário de descarte em duas etapas.
   Este front-end gera um protocolo demonstrativo e salva os dados no navegador.
   O envio real da imagem exige uma API/backend, que não faz parte deste projeto. */
(function () {
  'use strict';

  const formAgendamento = document.getElementById('form-agendamento');
  const formFoto = document.getElementById('form-foto');
  const etapaAgendamento = document.getElementById('agendamento');
  const etapaFoto = document.getElementById('enviar-foto');
  const campoData = document.getElementById('scheduledDate');
  const campoProtocolo = document.getElementById('uploadProtocol');
  const campoFoto = document.getElementById('uploadPhoto');
  const feedback = document.getElementById('uploadFeedback');
  const botaoVoltar = document.getElementById('voltar-agendamento');

  if (!formAgendamento || !formFoto || !etapaAgendamento || !etapaFoto) return;

  const CHAVE_AGENDAMENTO = 'ecosp_agendamento_atual';
  const CHAVE_REGISTRO_FOTO = 'ecosp_registro_foto';

  function dataLocalISO() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const dia = String(agora.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  if (campoData) campoData.min = dataLocalISO();

  function gerarProtocolo() {
    const ano = new Date().getFullYear();
    const sequencia = Math.floor(10000 + Math.random() * 90000);
    return `ECO-${ano}-${sequencia}`;
  }

  function abrirEtapa(numero) {
    const mostrarAgendamento = numero === 1;
    etapaAgendamento.hidden = !mostrarAgendamento;
    etapaFoto.hidden = mostrarAgendamento;
    if (mostrarAgendamento) {
      document.getElementById('citizenName')?.focus({ preventScroll: true });
    } else {
      campoProtocolo?.focus({ preventScroll: true });
    }
  }

  function mostrarFeedback(mensagem, erro = false) {
    if (!feedback) return;
    feedback.textContent = mensagem;
    feedback.classList.toggle('is-error', erro);
    feedback.hidden = false;
  }

  formAgendamento.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (!formAgendamento.reportValidity()) return;

    if (campoData && campoData.value < dataLocalISO()) {
      campoData.setCustomValidity('Escolha hoje ou uma data futura.');
      campoData.reportValidity();
      campoData.setCustomValidity('');
      return;
    }

    const dados = Object.fromEntries(new FormData(formAgendamento).entries());
    const protocolo = gerarProtocolo();
    dados.protocol = protocolo;
    dados.created_at = new Date().toISOString();

    try {
      localStorage.setItem(CHAVE_AGENDAMENTO, JSON.stringify(dados));
    } catch (erro) {
      console.warn('Não foi possível salvar o agendamento no navegador.', erro);
    }

    if (campoProtocolo) campoProtocolo.value = protocolo;
    if (feedback) {
      feedback.hidden = true;
      feedback.classList.remove('is-error');
      feedback.textContent = '';
    }
    abrirEtapa(2);
  });

  botaoVoltar?.addEventListener('click', () => abrirEtapa(1));

  formFoto.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (!formFoto.reportValidity()) return;

    const arquivo = campoFoto?.files?.[0];
    if (!arquivo) {
      mostrarFeedback('Selecione uma foto antes de continuar.', true);
      return;
    }
    if (!arquivo.type.startsWith('image/')) {
      mostrarFeedback('O arquivo selecionado não parece ser uma imagem. Escolha uma foto.', true);
      campoFoto.value = '';
      return;
    }
    if (arquivo.size > 5 * 1024 * 1024) {
      mostrarFeedback('A imagem ultrapassa o limite de 5 MB. Escolha um arquivo menor.', true);
      campoFoto.value = '';
      return;
    }

    const registro = {
      protocol: campoProtocolo?.value || '',
      file_name: arquivo.name,
      file_type: arquivo.type,
      file_size: arquivo.size,
      selected_at: new Date().toISOString(),
      status: 'aguardando envio ao servidor'
    };

    try {
      localStorage.setItem(CHAVE_REGISTRO_FOTO, JSON.stringify(registro));
      mostrarFeedback(`Protocolo ${registro.protocol}: a foto "${registro.file_name}" foi selecionada. Este protótipo não envia arquivos para um servidor; a integração de upload precisa de um backend.`, false);
    } catch (erro) {
      console.warn('Não foi possível salvar o registro local da foto.', erro);
      mostrarFeedback('A foto foi selecionada, mas o navegador não permitiu salvar o registro local.', true);
    }
  });
})();
