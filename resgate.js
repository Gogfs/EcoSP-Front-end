var SALDO_INICIAL = 1250;

function pegarSaldo() {
  var salvo = localStorage.getItem('ecosp_saldo');
  if (salvo === null) {
    return SALDO_INICIAL;
  }
  return Number(salvo);
}
var textoSaldo = document.getElementById('saldo-valor');
var caixaMensagem = document.getElementById('mensagem');

function mostrarSaldo() {
  textoSaldo.textContent = pegarSaldo().toLocaleString('pt-BR');
}

function mostrarMensagem(tipo, html) {
  caixaMensagem.className = 'mensagem mensagem--' + tipo;
  caixaMensagem.innerHTML = html;
  caixaMensagem.hidden = false;
}
function gerarCodigo() {
  var letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var codigo = '';
  for (var i = 0; i < 8; i++) {
    codigo += letras.charAt(Math.floor(Math.random() * letras.length));
  }
  return 'ECOSP-' + codigo;
}
function resgatar(titulo, custo) {
  var saldo = pegarSaldo();

  // Saldo insuficiente
  if (saldo < custo) {
    mostrarMensagem('erro',
      '<strong>⚠️ Saldo insuficiente!</strong>' +
      'Você possui <b>' + saldo + ' EcoPoints</b>, mas o item <em>' + titulo +
      '</em> requer <b>' + custo + ' EcoPoints</b>. Faltam <b>' + (custo - saldo) +
      ' EcoPoints</b>. Realize mais descartes nos ecopontos para acumular pontos!');
    return;
  }

  // Saldo suficiente: desconta, gera código e guarda no extrato
  var codigo = gerarCodigo();
  localStorage.setItem('ecosp_saldo', String(saldo - custo));

  var extrato = JSON.parse(localStorage.getItem('ecosp_extrato') || '[]');
  extrato.unshift({
    data: new Date().toLocaleDateString('pt-BR'),
    ecoponto: 'Resgate de benefício',
    material: titulo,
    peso: '-',
    pontos: -custo,
    status: 'Resgatado',
    codigo: codigo,
    tipo: 'saida'
  });
  localStorage.setItem('ecosp_extrato', JSON.stringify(extrato));

  mostrarSaldo();
  mostrarMensagem('sucesso',
    '<strong>✅ Resgate realizado com sucesso!</strong>' +
    'Você resgatou <b>' + titulo + '</b>. Seu código de voucher:<br>' +
    '<span class="codigo-voucher">' + codigo + '</span>');
}
var botoes = document.querySelectorAll('.botao-resgatar');
for (var i = 0; i < botoes.length; i++) {
  botoes[i].addEventListener('click', function () {
    resgatar(this.dataset.titulo, Number(this.dataset.custo));
  });
}

mostrarSaldo();
