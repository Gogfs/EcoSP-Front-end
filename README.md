# EcoSP Experience — versão integrada

Aplicação front-end em HTML5, CSS3 e JavaScript, com navegação SPA entre Início, Ecopontos, Extrato de Pontos e Recompensas.

## Como executar

Abra a pasta em um servidor web local (por exemplo, Live Server no VS Code ou Apache/XAMPP). Como a aplicação carrega arquivos JSON via `fetch`, evite abrir o `index.html` diretamente com `file://`.

## Estrutura

- `index.html`: estrutura das quatro telas e componentes compartilhados.
- `css/tokens.css`: variáveis de cores, tipografia, bordas e sombras.
- `css/style.css`: estilos globais, cabeçalho, navegação, splash screen e componentes comuns.
- `css/home.css`, `ecopontos.css`, `extrato.css`, `recompensas.css`: estilos por tela.
- `css/responsivo.css`: adaptação para tablet e celular.
- `js/store.js`: estado compartilhado; saldo e histórico usam as chaves `ecosp_saldo` e `ecosp_historico`.
- `js/navigation.js`: navegação SPA sincronizada.
- `js/theme.js`: tema claro/escuro persistente em `ecosp_tema`.
- `js/ecopontos.js`: consulta os ecopontos pela API PHP, apresenta os quatro primeiros na página inicial e aplica filtros pelos materiais aceitos.
- `js/api.js`: centraliza as requisições HTTP para a API do back-end.
- `js/recompensas.js`: valida saldo, debita pontos, emite voucher e registra a saída no histórico.
- `js/extrato.js`: apresenta o mesmo saldo e o histórico consolidado.
- `js/newsletter.js`: modal após 20 segundos e cadastro em JSON no `localStorage`.
- `js/splash.js`: progresso sincronizado durante 3 segundos.
- `data/`: dados demonstrativos em JSON.

## Observações

Os ecopontos e os materiais aceitos são carregados em tempo real do endpoint `EcoSP-Back-end/EcoSP/api/ecopoints.php`. O arquivo `data/ecopontos.json` permanece no projeto como material legado, mas não é mais utilizado pela página de ecopontos nem pelos destaques da página inicial. Benefícios, saldo inicial e histórico continuam demonstrativos para o protótipo. O saldo inicial é de 1.250 EcoPoints. Para testar novamente do zero, limpe os dados de `localStorage` do navegador (chaves iniciadas por `ecosp`).


## Integração dos ecopontos

1. Importe `EcoSP-Back-end/schema_inicial.sql` no MySQL.
2. Confirme as credenciais e a porta do MySQL em `EcoSP-Back-end/EcoSP/conexao.php`.
3. Disponibilize as pastas `EcoSP-Back-end` e `EcoSP-Front-end` no Apache (por exemplo, dentro de `htdocs`).
4. Confira se `API_BASE`, em `js/api.js`, aponta para `/EcoSP-Back-end/EcoSP/api`.
5. Abra o front-end por `http://localhost/EcoSP-Front-end/` (ou pelo endereço correspondente à pasta instalada).

O endpoint `GET /ecopoints.php` retorna um objeto por ecoponto, com `id`, `name`, `address`, `neighborhood`, `latitude`, `longitude`, `operating_hours`, `contact_phone` e `accepted_categories`. Cada categoria contém `id`, `name`, `slug` e `icon_name`. A ordenação é crescente por `id`.
