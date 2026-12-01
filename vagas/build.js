'use strict';
// Gera public/index.html (página completa para o Firebase Hosting) a partir de index.html.
const fs = require('fs');
const path = require('path');

const aqui = __dirname;
const cfg = path.join(aqui, 'firebase-config.js');
if (!fs.existsSync(cfg)) {
  console.error('\nFalta o arquivo firebase-config.js.\nCopie firebase-config.example.js para firebase-config.js e cole a configuração do seu app web do Firebase.\n');
  process.exit(1);
}
const fonte = fs.readFileSync(path.join(aqui, 'index.html'), 'utf8');
const corte = fonte.indexOf('</style>') + '</style>'.length;
const cabeca = fonte.slice(0, corte);
const corpo = fonte.slice(corte);
const SDK = '10.12.2';

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
${cabeca}
<script src="https://www.gstatic.com/firebasejs/${SDK}/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/${SDK}/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/${SDK}/firebase-firestore-compat.js"></script>
<script src="firebase-config.js"></script>
</head>
<body>
${corpo}
</body>
</html>
`;
fs.mkdirSync(path.join(aqui, 'public'), { recursive: true });
fs.writeFileSync(path.join(aqui, 'public', 'index.html'), html);
fs.copyFileSync(cfg, path.join(aqui, 'public', 'firebase-config.js'));
console.log('public/ pronto para o deploy.');
