# Modelagem

Contratos, fluxo e divisão de arquivos do É golpe?. Os tipos estão em [`src/nucleo/tipos.ts`](../src/nucleo/tipos.ts), que é a fonte da verdade: este documento explica o porquê. Só o orquestrador altera os tipos compartilhados; subagentes propõem mudanças no relatório.

## Componentes

```mermaid
flowchart LR
  TG[Telegram] -->|webhook| R[app/api/telegram/route.ts]
  R --> A[src/canais/telegram<br/>adaptador]
  A -->|limite| L[src/limite<br/>Upstash Redis]
  A -->|Entrada| N[src/nucleo/analisar.ts]
  N --> E[src/extracao<br/>Claude]
  N --> S[src/sinais<br/>sem IA]
  N --> Y[src/sintese<br/>Claude]
  N --> G[src/nucleo/guardas.ts]
  G -->|o_que_fazer| RT[(dados/roteiros.json)]
  A -->|ação escolhida| RA[(dados/roteiros-acoes.json)]
  S --> B[(dados/bancos.json)]
  S --> M[(dados/marcas.json)]
  S --> X[RDAP · Safe Browsing · OpenPhish · encurtadores]
  N -->|Veredito| A
  AV[avaliacao/rodar.ts] -->|direto, sem bot| N
```

## Sequência de uma análise

```mermaid
sequenceDiagram
  participant U as Pessoa
  participant T as Telegram
  participant W as Webhook (Vercel)
  participant Rd as Redis
  participant N as Núcleo
  U->>T: texto, print ou link
  T->>W: POST /api/telegram (com secret token)
  W->>W: valida X-Telegram-Bot-Api-Secret-Token
  W-->>T: 200 imediato; processamento continua em after()
  W->>Rd: INCR contador do usuário (hora) e do bot (dia)
  alt passou do limite
    W->>T: orientação básica
  else dentro do limite
    W->>T: "Analisando..."
    W->>N: analisar(Entrada)
    N->>N: 1. extrair (Claude, saída validada por schema)
    N->>N: 2. verificarSinais (paralelo, timeout curto)
    N->>N: 3. sintetizar (Claude) + guardas + roteiro fixo
    N-->>W: Veredito
    W->>T: veredito + botões "Já paguei" e "Já cliquei"
  end
  U->>T: escolhe pagamento ou clique
  T->>W: callback_query (data = "menu:<opção>:<tipo>")
  W->>T: pergunta como pagou ou o que houve após o clique
  U->>T: informa a ação realizada
  T->>W: callback_query (data = "acao:<ação>:<tipo>")
  W->>T: passos fixos de dados/roteiros-acoes.json
```

## Tipos

| Tipo | Papel | Quem produz | Quem consome |
|---|---|---|---|
| `Entrada` | Texto e/ou imagens, sem nada do canal | adaptador | núcleo |
| `Extracao` | Links, chaves Pix, linhas digitáveis, telefones, remetente alegado, pedido de dinheiro, urgência, trechos citáveis | extração | sinais, síntese |
| `Evidencia` | Resultado objetivo de um sinal: `alerta`, `confirmacao`, `neutro` ou `sem_resultado`, com descrição em linguagem simples | sinais | síntese, guardas |
| `Sinal` | Interface de cada verificação: `verificar(extracao, ctx)`, nunca lança | sinais | `verificarSinais` |
| `ResultadoSintese` | Nível, tipo e motivos escolhidos pelo modelo | síntese | guardas |
| `Veredito` | Contrato com os adaptadores (`nivel`, `tipo`, `motivos`, `o_que_fazer`) | guardas | adaptadores |
| `Marca` | Domínios oficiais, nome popular, palavras-chave, telefones, códigos do banco (`codigoBanco`, `codigosBanco`), `hospedaTerceiros` | `dados/bancos.json` e `dados/marcas.json` | sinais |
| `Roteiro` | Passos `antes` e `depois` por tipo de golpe | `dados/roteiros.json` | guardas, adaptador |
| `CasoDeAvaliacao` | Caso sintético com nível e tipo esperados | `avaliacao/casos.json` | `avaliacao/rodar.ts` |

### Decisões

- **`sem_resultado` ≠ `neutro` ≠ `confirmacao`.** Só `confirmacao` pode apoiar 🟢. `neutro` (ex.: não está no Safe Browsing) não é evidência de segurança. `sem_resultado` (RDAP fora do ar) não sustenta nada. Domínios em `Marca.dominiosNaoConferidos` evitam falso alerta de imitação mas nunca geram `confirmacao`; marcas com `Marca.somenteHostExato` (como `govbr`) só confirmam os hosts exatos listados.
- **A síntese não escreve `o_que_fazer`.** Ela devolve `ResultadoSintese`; o núcleo copia `Roteiro.antes` do tipo escolhido (`src/nucleo/guardas.ts`).
- **Guardas em código, depois do modelo** (`aplicarGuardas`): motivo sem evidência é descartado; 🟢 com qualquer `alerta` vira 🟡; 🔴/🟡 sem motivo vira 🟡 com motivo genérico; 🟢 sempre tem tipo `nenhum`.
- **Falha nunca vira 🟢.** Erro, timeout ou recusa em qualquer etapa → `vereditoDeFalha()` (🟡 + orientação básica). `analisar()` nunca lança.
- **Botões por ação:** `menu:pagou:<tipo>` e `menu:clicou:<tipo>` abrem escolhas; `acao:<ação>:<tipo>` mostra os passos de `dados/roteiros-acoes.json` mais os complementos por tipo de `dados/roteiros-complementos.json`. Os callbacks contêm somente enums, sem conteúdo do usuário. Em `VERCEL_ENV=production`, qualquer roteiro novo com `revisado: false` mantém o botão antigo `depois:<tipo>`; callbacks novos já enviados também recebem o roteiro anterior. O contrato `Veredito` mantém as 4 chaves e nenhum estado de conversa é gravado entre mensagens.
- **Citações da síntese:** em texto, trechos extraídos são ampliados para a frase original; a síntese só aceita evidência presente na extração ou em um sinal e recupera a fonte completa antes de exibir. As explicações são frases fixas por categoria, sem texto livre do modelo.
- **Motivos:** a síntese seleciona citações sustentadas pela extração ou pelos sinais; o texto mostrado é montado em código a partir dessas fontes. A frase livre do modelo não pode acrescentar um fato ao motivo exibido.
- **Tempo:** o webhook responde 200 na hora e analisa dentro de `after()` (Next.js), para o Telegram não reenviar a atualização. `maxDuration` da rota: 60 s. Prazo do núcleo: 50 s; dos sinais: 8 s no total, cada chamada externa com 3–4 s.
- **Modelo** vem de `MODELO_CLAUDE` (padrão `claude-haiku-5-5`) ou de `OpcoesAnalise.modelo` (avaliação).
- **Injeção de dependências:** `analisarDetalhado(entrada, { etapas, cliente, fetch, agora })` permite testar sem rede e permite à avaliação ver extração e evidências.

## Funções públicas

| Módulo | Função | Contrato |
|---|---|---|
| `src/nucleo/analisar.ts` | `analisar(entrada, opcoes?) → Promise<Veredito>` | nunca lança |
| | `analisarDetalhado(entrada, opcoes?) → Promise<AnaliseDetalhada>` | para avaliação |
| `src/extracao/extrair.ts` | `extrair(entrada, deps) → Promise<Extracao>` | lança em falha/recusa/saída inválida |
| `src/sinais/index.ts` | `verificarSinais(extracao, ctx) → Promise<Evidencia[]>` | nunca lança |
| `src/sintese/sintetizar.ts` | `sintetizar(extracao, evidencias, deps) → Promise<ResultadoSintese>` | lança em falha |
| `src/nucleo/roteiros.ts` | `passosAntes(tipo)`, `passosDepois(tipo)`, `ORIENTACAO_BASICA` | |
| `src/nucleo/log.ts` | `registrarAnalise(meta)` | só metadados |

## Dados persistidos

Nada do conteúdo do usuário é persistido. O que existe:

| Onde | O quê | Validade |
|---|---|---|
| Redis | `limite:u:<idTelegram>:<AAAAMMDDHH>` → contador | expira em 1 h |
| Redis | `limite:bot:<AAAAMMDD>` → contador | expira em 24 h |
| `dados/bancos.json` | base dedicada de instituições bancárias e de pagamento (domínios, telefones oficiais e códigos COMPE conferidos) | mantido à mão |
| `dados/marcas.json` | base de referência de marcas (governo, entregas e lojas) | mantido à mão |
| `dados/roteiros.json` | roteiros por tipo | revisão da equipe pendente (`revisado: false`) |
| `dados/roteiros-acoes.json` | passos por ação informada pela pessoa | revisão da equipe pendente (`revisado: false`) |
| `dados/roteiros-complementos.json` | passos adicionais por tipo de golpe | revisão da equipe pendente (`revisado: false`) |
| `dados/openphish.json` | feed comunitário do OpenPhish (importado no bundle) | `npx tsx scripts/atualizar-openphish.ts` |
| `avaliacao/casos.json` | casos sintéticos | mantido pela avaliação |

## Divisão de arquivos por frente

| Frente | Arquivos |
|---|---|
| orquestrador | `src/nucleo/**`, `docs/**`, configuração do projeto, README, AGENTS.md |
| `telegram` | `app/api/telegram/**`, `src/canais/telegram/**`, `src/limite/**`, `scripts/configurar-webhook.ts`, `.env.example` |
| `extracao-sintese` | `src/extracao/**`, `src/sintese/**`, `scripts/analisar-exemplo.ts` |
| `sinais` | `src/sinais/**`, `dados/bancos.json`, `dados/marcas.json`, `dados/openphish.json`, `scripts/atualizar-openphish.ts` |
| `avaliacao` | `avaliacao/**` |
| interface e experiência (equipe) | `dados/roteiros.json`, `dados/roteiros-acoes.json`, `dados/roteiros-complementos.json`, `app/page.tsx` e estilos da landing |
