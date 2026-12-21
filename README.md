# Vagas de Reparo

Quadro para organizar as vagas de reparo dos técnicos, de manhã e à tarde, separadas por área (**V/A** e **L**). Ele mostra na hora quantas vagas livres existem em cada área e período e gera a mensagem pronta para mandar no grupo.

Os dados ficam salvos no Firestore. Dá para voltar em qualquer dia e ver o que foi marcado, feito ou não feito. Várias pessoas podem usar ao mesmo tempo e as mudanças aparecem para todo mundo na hora.

## Como usar

**Topo da página**
- **‹ ›**, o calendário e **Hoje** escolhem o dia. Domingo está disponível no calendário; entra nos relatórios a partir de 22/12/2026, sem recalcular as semanas antigas.
- **Relatório** abre o relatório de reparos (veja abaixo). **Voltar ao quadro** fecha.
- **Modo escuro / Modo claro** troca o tema. A escolha fica lembrada no navegador.

**Resumo**
- Total de vagas livres na manhã (08h às 13h) e na tarde.
- Quantas vagas livres existem em cada área e com quais técnicos.

**Quadro dos técnicos**

| Ação | O que acontece |
|---|---|
| Tocar em **Livre** | A vaga fica **Ocupada** |
| Tocar em **Ocupada** | A vaga volta a ficar livre |
| Tocar na etiqueta **V/A** ou **L** da vaga | Troca a área daquela vaga |
| **−** e **+** | Tira ou adiciona vagas do técnico naquele dia. O − só tira vaga livre |
| Chave **Trabalha neste dia** | Desligada, o técnico e as vagas dele saem da conta do dia |
| **✓ Feito** / **✗ Não feito** | Registra o resultado do reparo. O balanço do dia aparece embaixo de "Técnicos" |

**Copiar vagas livres** copia a mensagem no modelo do grupo:

```
Terça-feira 01.12.2026

Manhã: (1) V e A
Tarde: (9) V e A (5) L
```

Área sem vaga livre não aparece na mensagem. Período sem nenhuma vaga sai como `(0)`.

**Equipe** muda o padrão de todos os dias: nome, horário, vagas de manhã e de tarde, área padrão de cada técnico e a lista de áreas. Também adiciona técnicos e **exclui**: toque em Excluir, depois em **Confirmar** (ou **Cancelar** para desistir) e em Salvar equipe. O técnico excluído some do quadro a partir do dia da exclusão, e deixa de entrar automaticamente nos dias posteriores à exclusão. Os relatórios históricos e reparos registrados continuam disponíveis; o texto “(excluído)” não é exibido. Se alguém com o mesmo nome for cadastrado de novo, o histórico volta a ficar junto. O que você muda no quadro com −, + e a chave vale só para o dia escolhido.

### Relatório

Mostra, por **Dia**, **Semana** (segunda a domingo a partir de 22/12/2026) ou **Mês**, os técnicos que trabalharam no período, mesmo que tenham sido excluídos depois:

**Semana e Mês**

| Coluna | Conta |
|---|---|
| Total geral | Reparos marcados como ✓ Feito |
| Dias trabalhados | Dias marcados no quadro, até hoje, com a chave do técnico ligada |
| Média semanal / Média mensal | Total geral ÷ dias trabalhados, com duas casas (31 ÷ 6 = 5,16), como na folha da semana |

**Dia**

| Coluna | Conta |
|---|---|
| Total geral | Todos os reparos marcados no dia |
| Feitos | Reparos marcados como ✓ Feito |
| Sem retorno | Reparos ocupados ainda sem Feito ou Não feito |

**‹ ›** passam para o período anterior ou o próximo. **Imprimir** imprime só o título e a tabela, sem cabeçalho nem rodapé do navegador.

### Equipe inicial

| Técnico | Horário | Área padrão | Manhã | Tarde |
|---|---|---|---|---|
| Isaílson | 08h | V/A | 3 | 3 |
| Miguel | 08h | V/A | 3 | 3 |
| Misael | 08h | V/A | 3 | 3 |
| Robson | 08h | L | 3 | 3 |
| Ederson | 10h às 19h | V/A | 1 | 3 |
| Fernando | 10h às 19h | V/A | 1 | 3 |
| Rafael | 10h às 19h | V/A | 1 | 3 |

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `vagas/index.html` | A página inteira: visual, quadro e regras de contagem |
| `vagas/firebase-config.js` | Liga a página ao projeto Firebase `vagasoptelecom` e diz se exige login |
| `vagas/firestore.rules` | Regras de acesso do banco |
| `vagas/build.js` | Monta a página final em `vagas/public/` |
| `vercel.json` | Diz à Vercel como montar e publicar o site |
| `vagas/publicar.js` e `publicar.bat` | Publicam no Firebase Hosting, pelo computador ou pelo GitHub |
| `.github/workflows/deploy-vagas.yml` | Publicação automática no Firebase Hosting (opcional) |

## Publicação

### Vercel (em uso)

O site é publicado pela Vercel a cada mudança enviada ao GitHub. Não precisa fazer nada além de enviar a mudança.

Para criar o projeto do zero em outra conta:

1. No Firebase (projeto `vagasoptelecom`), abra **Firestore Database → Regras**, cole o conteúdo de `vagas/firestore.rules` e clique em **Publicar**.
2. Em [vercel.com](https://vercel.com), vá em **Add New → Project** e importe este repositório. Escolha o nome do site em **Project Name** e clique em **Deploy**. O resto já está configurado no `vercel.json`.

### Firebase Hosting (opcional)

O mesmo site também pode ser publicado em `vagasoptelecom.web.app`. Escolha um dos jeitos:

**Pelo computador:** com o [Node.js](https://nodejs.org) instalado, dê dois cliques em `vagas/publicar.bat`. No Mac ou no Linux, rode `node vagas/publicar.js`.

**Pelo GitHub, sem computador:**
1. Crie uma conta de serviço no Google Cloud com os papéis **Administrador do Firebase** e **Consumidor do Service Usage** e gere uma chave JSON.
2. Em **Settings → Secrets and variables → Actions**, crie:
   - o segredo `FIREBASE_SERVICE_ACCOUNT`, com o conteúdo da chave;
   - a variável `FIREBASE_PROJECT_ID` = `vagasoptelecom`.
3. A cada mudança, o workflow **Publicar Vagas no Firebase** publica sozinho. Ele também pode ser rodado na aba **Actions**.

## Acesso

Hoje o site **não pede login**: quem tem o link vê e marca vagas. As regras do Firestore só aceitam gravações no formato do quadro (`config/equipe` e `dias/AAAA-MM-DD`) e não deixam apagar dias. Mesmo assim, passe o link só para quem usa.

Para passar a exigir login:
1. No Firebase, abra **Authentication**, ative **E-mail/senha** e cadastre os usuários.
2. Em `vagas/firebase-config.js`, troque `VAGAS_EXIGIR_LOGIN` para `true`.
3. Troque as regras do Firestore por regras com a lista de e-mails autorizados, por exemplo:

   ```
   match /{documento=**} {
     allow read, write: if request.auth != null
       && request.auth.token.email in ['voce@exemplo.com', 'supervisora@exemplo.com'];
   }
   ```

## Como os dados ficam guardados (Firestore)

- `config/equipe`: técnicos, horários, vagas padrão, área padrão de cada um e a lista de áreas. Se ainda não existir, a página usa a equipe inicial acima. Técnico novo guarda o dia em que entrou (`desde`); técnico excluído fica guardado com `excluido` e `excluidoEm`, para preservar o histórico.
- `dias/AAAA-MM-DD`: o que vale naquele dia, para cada técnico:
  - se trabalha (`ativo`);
  - quantas vagas tem na `manha` e na `tarde`;
  - em `vagas`, a área de cada vaga, se está ocupada e o resultado (`feito` ou `nao`).

## Testar localmente

```bash
node vagas/build.js
```

Depois, abra `vagas/public/index.html` no navegador. Ele usa o mesmo Firestore do site, então cuidado: o que você marcar ali aparece para todo mundo.
