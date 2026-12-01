'use strict';
/**
 * Publica o quadro de Vagas de Reparo no Firebase, do zero, com poucas perguntas.
 *
 * Faz sozinho: login no Firebase, cria (ou reaproveita) o projeto, cria o app web,
 * baixa a configuração, cria o banco Firestore em São Paulo, grava as regras com os
 * e-mails autorizados e faz o deploy. No final mostra o endereço do site.
 *
 * Uso:  node publicar.js      (ou dois cliques em publicar.bat no Windows)
 *
 * Na nuvem (GitHub Actions) roda sem perguntas: lê FIREBASE_PROJECT_ID e
 * EMAILS_AUTORIZADOS do ambiente e usa a conta de serviço de
 * GOOGLE_APPLICATION_CREDENTIALS no lugar do login.
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const AQUI = __dirname;
const VERSAO_CLI = '13.35.1';
const LOCAL_BANCO = 'southamerica-east1';
const NUVEM = process.env.GITHUB_ACTIONS === 'true';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const fila = [];
let esperando = null;
rl.on('line', (l) => { if (esperando) { const r = esperando; esperando = null; r(l.trim()); } else fila.push(l.trim()); });
rl.on('close', () => { if (esperando) { console.log('\nCancelado.'); process.exit(1); } });
function perguntar(q) {
  process.stdout.write(q);
  if (fila.length) { const l = fila.shift(); console.log(l); return Promise.resolve(l); }
  return new Promise((r) => { esperando = r; });
}

function titulo(t) { console.log(`\n=== ${t} ===`); }
function falhar(msg) {
  console.error(`\nERRO: ${msg}\n`);
  rl.close();
  process.exit(1);
}

let CLI = 'firebase';
function cli(args, { json = false, interativo = false } = {}) {
  const cmd = `${CLI} ${args}${json ? ' --json' : ''}`;
  const r = spawnSync(cmd, { cwd: AQUI, shell: true, stdio: interativo ? 'inherit' : ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
  if (interativo) return { ok: r.status === 0 };
  const saida = (r.stdout || '') + (r.stderr || '');
  if (!json) return { ok: r.status === 0, saida };
  const i = (r.stdout || '').indexOf('{');
  let dados = null;
  try { dados = JSON.parse(r.stdout.slice(i)); } catch { /* sem JSON */ }
  const ok = r.status === 0 && dados && dados.status === 'success';
  return { ok, dados, saida, erro: dados && dados.error ? dados.error : saida.trim().split('\n').slice(-3).join(' ') };
}

function prepararCli() {
  const r = spawnSync('firebase --version', { shell: true, encoding: 'utf8' });
  if (r.status === 0) return;
  console.log('Firebase CLI não encontrado. Vou usar via npx (o primeiro uso baixa o programa, pode demorar um pouco).');
  CLI = `npx -y firebase-tools@${VERSAO_CLI}`;
}

function lerEmails(texto) {
  return String(texto || '').split(/[,;\s]+/).map((s) => s.trim().toLowerCase()).filter((s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s));
}

async function main() {
  const [maior] = process.versions.node.split('.').map(Number);
  if (maior < 18) falhar(`Seu Node.js é a versão ${process.versions.node}. Instale a versão LTS em https://nodejs.org e rode de novo.`);

  console.log('Publicar Vagas de Reparo no Firebase');
  prepararCli();

  let emails, projeto;
  if (NUVEM) {
    titulo('1/7  Conta de serviço');
    projeto = String(process.env.FIREBASE_PROJECT_ID || '').trim().toLowerCase();
    emails = lerEmails(process.env.EMAILS_AUTORIZADOS);
    if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) falhar('Falta o segredo FIREBASE_SERVICE_ACCOUNT no GitHub.');
    if (!projeto) falhar('Falta a variável FIREBASE_PROJECT_ID no GitHub.');
    console.log(`Projeto: ${projeto}`);
    titulo('2/7  Quem vai poder usar');
    console.log(emails.length ? emails.join(', ') : 'Sem lista de e-mails (modo sem login).');
    titulo('3/7  Projeto');
    console.log('Usando o projeto criado no console do Firebase.');
  } else {
    titulo('1/7  Login na sua conta Google');
    console.log('Se abrir o navegador, entre com a conta Google onde quer o projeto e autorize.');
    if (!cli('login', { interativo: true }).ok) falhar('Não foi possível fazer o login no Firebase.');

    titulo('2/7  Quem vai poder usar');
    emails = [];
    while (!emails.length) {
      emails = lerEmails(await perguntar('E-mail(s) que vão entrar no sistema (separe por vírgula): '));
      if (!emails.length) console.log('Digite pelo menos um e-mail válido.');
    }

    titulo('3/7  Projeto');
    const lista = cli('projects:list', { json: true });
    const existentes = lista.ok ? (lista.dados.result || []).map((p) => p.projectId) : [];
    if (existentes.length) console.log('Projetos que você já tem: ' + existentes.join(', '));
    console.log('O ID vira o endereço do site: ID.web.app. Use letras minúsculas, números e hífen (6 a 30 caracteres).');
    projeto = '';
    while (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projeto)) {
      projeto = (await perguntar('ID do projeto (um que já existe ou um novo, ex.: vagas-reparo-suaempresa): ')).toLowerCase();
    }
    if (!existentes.includes(projeto)) {
      console.log(`Criando o projeto ${projeto} (leva cerca de 1 minuto)...`);
      const c = cli(`projects:create ${projeto} --display-name "Vagas de Reparo"`, { json: true });
      if (!c.ok) {
        falhar(`Não consegui criar o projeto: ${c.erro}\n` +
          'Dica: o ID pode já estar em uso por outra pessoa. Se for a primeira vez usando o Firebase nesta conta, ' +
          'entre em https://console.firebase.google.com, aceite os termos, crie o projeto por lá e rode este script de novo informando o ID dele.');
      }
    } else {
      console.log(`Usando o projeto que já existe: ${projeto}`);
    }
  }
  const P = `--project ${projeto}`;

  titulo('4/7  App web e configuração');
  const arqCfg = path.join(AQUI, 'firebase-config.js');
  if (fs.existsSync(arqCfg) && fs.readFileSync(arqCfg, 'utf8').includes(`"${projeto}.firebaseapp.com"`)) {
    console.log('firebase-config.js já está configurado para este projeto.');
  } else {
    const apps = cli(`apps:list WEB ${P}`, { json: true });
    let appId = apps.ok && (apps.dados.result || [])[0] ? apps.dados.result[0].appId : null;
    if (!appId) {
      const a = cli(`apps:create WEB "Vagas de Reparo" ${P}`, { json: true });
      if (!a.ok) falhar(`Não consegui criar o app web: ${a.erro}`);
      appId = a.dados.result.appId;
    }
    const cfg = cli(`apps:sdkconfig WEB ${appId} ${P}`, { json: true });
    if (!cfg.ok) falhar(`Não consegui baixar a configuração do app: ${cfg.erro}`);
    let sdk = cfg.dados.result.sdkConfig;
    if (!sdk && cfg.dados.result.fileContents) {
      const t = cfg.dados.result.fileContents;
      sdk = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
    }
    if (!sdk || !sdk.apiKey) falhar('A configuração do app veio incompleta. Rode o script de novo.');
    const campos = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
    const config = Object.fromEntries(campos.filter((k) => sdk[k]).map((k) => [k, sdk[k]]));
    fs.writeFileSync(path.join(AQUI, 'firebase-config.js'),
      `// Gerado por publicar.js. Esses valores não são senha: a proteção fica em firestore.rules.\nwindow.FIREBASE_CONFIG = ${JSON.stringify(config, null, 2)};\n`);
    console.log('firebase-config.js criado.');
  }

  titulo('5/7  Banco de dados (Firestore, São Paulo)');
  const db = cli(`firestore:databases:create "(default)" --location ${LOCAL_BANCO} ${P}`, { json: true });
  if (db.ok) console.log('Banco criado.');
  else if (/already exists|ALREADY_EXISTS|409/i.test(db.saida)) console.log('O banco já existia, tudo certo.');
  else {
    falhar(`Não consegui criar o banco: ${db.erro}\n` +
      `Crie manualmente em https://console.firebase.google.com/project/${projeto}/firestore ` +
      `(modo produção, local ${LOCAL_BANCO}) e rode este script de novo.`);
  }

  titulo('6/7  Regras de acesso');
  if (emails.length) {
  const regras = fs.readFileSync(path.join(AQUI, 'firestore.rules'), 'utf8')
    .replace(/request\.auth\.token\.email in \[[\s\S]*?\]/, `request.auth.token.email in [\n        ${emails.map((e) => `'${e}'`).join(',\n        ')}\n      ]`);
  fs.writeFileSync(path.join(AQUI, 'firestore.rules'), regras);
  }
  fs.writeFileSync(path.join(AQUI, '.firebaserc'), JSON.stringify({ projects: { default: projeto } }, null, 2) + '\n');
  console.log(emails.length && /email in/.test(fs.readFileSync(path.join(AQUI, 'firestore.rules'), 'utf8'))
    ? 'Só estes e-mails vão ver e marcar vagas: ' + emails.join(', ')
    : 'Regras do modo sem login: quem tem o link vê e marca vagas.');

  titulo('7/7  Deploy');
  cli(`hosting:sites:create ${projeto} ${P}`, { json: true }); // garante o site padrão; se já existe, segue
  if (!cli(`deploy ${P}${NUVEM ? ' --non-interactive' : ''}`, { interativo: true }).ok) falhar('O deploy falhou. Veja a mensagem acima e rode de novo.');

  const url = `https://${projeto}.web.app`;
  console.log(`
==========================================================
 Publicado em: ${url}
==========================================================

Falta só UM passo (1 minuto), que o Firebase não deixa fazer por script:

  1. Abra: https://console.firebase.google.com/project/${projeto}/authentication/providers
  2. Clique em "Vamos começar" (se aparecer), depois em "E-mail/senha", ative e salve.
  3. Vá na aba "Users/Usuários" > "Adicionar usuário" e cadastre:
       ${emails.join('\n       ')}
     com a senha que cada um vai usar.

Depois é só abrir ${url} e entrar.
Para publicar uma atualização no futuro, rode este script de novo e informe o mesmo projeto (${projeto}).
`);
  if (NUVEM && process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Publicado em ${url}\n\nSó estes e-mails entram: ${emails.join(', ')}\n`);
  }
  rl.close();
}

main().catch((e) => falhar(e && e.message ? e.message : String(e)));
