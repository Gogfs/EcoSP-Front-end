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
- `js/ecopontos.js`: carrega os dados e aplica filtros por material.
- `js/recompensas.js`: valida saldo, debita pontos, emite voucher e registra a saída no histórico.
- `js/extrato.js`: apresenta o mesmo saldo e o histórico consolidado.
- `js/newsletter.js`: modal após 20 segundos e cadastro em JSON no `localStorage`.
- `js/splash.js`: progresso sincronizado durante 3 segundos.
- `data/`: dados demonstrativos em JSON.

## Observações

Os dados de ecopontos, benefícios, saldo inicial e histórico são demonstrativos para o protótipo. O saldo inicial é de 1.250 EcoPoints. Para testar novamente do zero, limpe os dados de `localStorage` do navegador (chaves iniciadas por `ecosp`).
