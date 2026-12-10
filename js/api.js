// Endereço base da API do back-end
// No localhost usa o back-end local (XAMPP/Apache); fora dele, usa o Render
const EXECUTANDO_LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const API_BASE = EXECUTANDO_LOCAL
    ? `${location.origin}/EcoSP-Back-end/EcoSP/api`
    : "https://ecosp-back-end.onrender.com/api";

// Construção das URLs
function montarURL(endpoint, parametros = {}) {

    // Remove barras desnecessárias do início do endpoint
    const caminho = endpoint.replace(/^\/+/, '');

    // Monta a URL utilizando o endereço da API
    const url = new URL(
        caminho,
        `${API_BASE.replace(/\/+$/, '')}/`
    );

    // Adiciona os parâmetros da consulta
    Object.entries(parametros).forEach(([chave, valor]) => {
        if (
            valor !== undefined &&
            valor !== null &&
            String(valor).trim() !== ''
        ) {
            url.searchParams.set(chave, valor);
        }
    });

    return url.toString();

}


// Tratamento de erros
function obterMensagemErro(dados, status){
    if(Array.isArray(dados)){
        if(typeof dados[0] === 'string'){
            return dados[0];
        }
    }

    // Verifica os formatos de erro utilizados pelos endpoints
    if(dados && typeof dados === 'object'){
        return dados.erro 
        || dados.mensagem 
        || dados.message 
        || dados.Erro 
        || dados.resposta
        || `Erro na requisição. Código HTTP: ${status}`;
    }

    if(typeof dados === 'string' && dados.trim() !== ''){
        return dados;
    }

    return `Erro na requisição. Código HTTP: ${status}`;
}


// Função principal de requisição

async function requisitar(endpoint, opcoes = {}){
    const {
        method = 'GET',
        params = {},
        body = null,
        headers = {},
    } = opcoes;

    // Monta a url com seus respectivos parâmetros
    const url = montarURL(endpoint, params);
    console.log('[EcoSP API] Requisição:', method, url);

    // Configuração dos cabeçalhos da requisição
    const cabecalhos = new Headers(headers);

    cabecalhos.set('Accept', 'application/json');

    // Configura a requisição
    const configuracao = {
        method: method,
        headers: cabecalhos,
        credentials: "include"
    };

    // Verifica se o corpo contém um arquivo ou dados JSON
    if(body instanceof FormData){
        // FormData é utilizado no envio de fotos. O navegador configura automaticamente o Content-Type
        configuracao.body = body;
    }
    else if(body !== null && body !== undefined){
        // Objetos JavaScript são enviados em formato JSON
        cabecalhos.set('Content-Type', 'application/JSON');

        configuracao.body = JSON.stringify(body);
    }

    // Executa a requisição HTTP
    let resposta;

    try {
        resposta = await fetch(url, configuracao);
    }
    catch(erro) {
        throw new Error(
            `Não foi possível conectar a API. Verifique o servidor e o endereço configurado. Detalhes: ${erro.message}`
        );
    }

    // Lê a resposta recebida do PHP
    const texto = await resposta.text();
    let dados = null;

    // Tenta converter a resposta para JSON
    if(texto.trim() !== ''){
        try {
            dados = JSON.parse(texto);
        }
        catch(erro) {
            dados = {
                resposta: texto.substring(0, 300)
            };
        }
    }

    // Verifica se a requisição foi bem sucedida
    if(!resposta.ok){
        const mensagem = obterMensagemErro(
            dados,
            resposta.status
        );

        const erro = new Error(
            `${mensagem} (HTTP${resposta.status})`
        );

        erro.status = resposta.status;
        erro.dados = dados;

        throw erro;
    }

    // Verifica se o servidor retornou um JSON válido
    if(dados && typeof dados === 'object' && !Array.isArray(dados) && Object.prototype.hasOwnProperty.call(dados, 'resposta')){
        throw new Error(
            'A API retornou uma resposta que nãi é JSON válido. Verifique os arquivos PHP'
        );
    }

    return dados;
}

// Organização dos endpoints da API
const EcoSPApi = {
    // categorias = endpoint: GET categories.php
    categories: {
        list(){
            return requisitar('categories.php');
        }
    },

    // ecopontos = endpoint: GET ecopoints.php
    ecopoints: {
        list(filtros = {}){
            return requisitar('ecopoints.php', {
                params: filtros
            });
        }
    },

    // agendamentos = endpoint: POST schedules.php
    schedules: {
        create(dados){
            return requisitar('schedules.php', {
                method: 'POST',
                body: dados
            });
        },

        // foto = endpoint: POST schedules/upload-photo.php
        uploadPhoto(formData){
            if(!(formData instanceof FormData)){
                throw new TypeError(
                    'O envio da fotografia exige um objeto FormData.'
                );
            }

            return requisitar('schedules/upload-photo.php', {
                method: 'POST',
                body: formData
            });
        }
    },

    

    // histórico do cidadão = endpoint: GET schedules/citizen.php/{email}
    citizens: {
        getByEmail(email){
            if(!email || !String(email).trim()){
                throw new Error(
                    'Informe o e-mail do cidadão.'
                );
            }

            const emailCodificado = encodeURIComponent(
                String(email).trim()
            );

            return requisitar(
                `schedules/citizen.php/${emailCodificado}`
            );
        }
    },

    // sessão do cidadão (session_start no PHP) = endpoint: session.php
    session: {
        get(){
            return requisitar('session.php', { params: { t: Date.now() } });
        },

        set(email, nome){
            return requisitar('session.php', {
                method: 'POST',
                body: { email: email, name: nome || '' }
            });
        },

        redeem(pontos, email){
            return requisitar('session.php', {
                method: 'POST',
                body: { action: 'redeem', points: pontos, email: email || '' }
            });
        },

        clear(){
            return requisitar('session.php', { method: 'DELETE' });
        }
    }
};

// Disponibilização da API para outros JS

// Torna o objeto acessível globalmente
window.EcoSPApi = EcoSPApi;

// Disponibiliza o endereço para consultas e depuração
window.ECOSP_API_BASE = API_BASE;

// Indica no console que a camada de API foi carregada
console.info('EcoSP API carregada', API_BASE);