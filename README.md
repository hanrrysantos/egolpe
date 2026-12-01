# É golpe? 

**Encaminhe a mensagem suspeita. Receba um veredito claro, em segundos.**

Bot no Telegram que analisa mensagens, prints e links suspeitos e diz, em linguagem simples, se aquilo é seguro, suspeito ou golpe, explicando por quê e o que fazer agora. Pensado para quem tem pouca familiaridade com tecnologia e para as famílias que cuidam dessas pessoas.

> Projeto desenvolvido para o **Hack Brasil 2026**, trilha **Cibersegurança**.

- **Bot:** [@EGolpeBot](https://t.me/EGolpeBot)
- **Site:** [egolpe.vercel.app](https://egolpe.vercel.app)
- **Vídeo de demonstração:** [assistir no Google Drive](https://drive.google.com/file/d/195sVmMuty_iBjAYV0Tm_5SfJHfPqmI_c/view)

## O problema

O golpe digital virou o crime patrimonial mais comum do Brasil.

- O país registrou **2.261.055 ocorrências de estelionato em 2025**, alta de 3,1% sobre 2024 e de **429,8% desde 2018**, quando começou a série histórica do Anuário Brasileiro de Segurança Pública. O próprio Anuário liga esse crescimento à digitalização dos serviços financeiros e ao uso disseminado do Pix.
- Segundo pesquisa Datafolha com o Fórum Brasileiro de Segurança Pública (julho de 2024 a junho de 2025), **33,4% dos brasileiros com 16 anos ou mais foram vítimas de fraude digital com prejuízo financeiro**, contra 21,8% vítimas de crimes presenciais.
- Na mesma pesquisa, **cerca de 24 milhões de pessoas caíram em golpes de Pix ou boleto falso**, com prejuízo médio de **R$ 1.198 por vítima**, e **46,4 milhões receberam mensagens ou ligações de falsas centrais de atendimento**.

Os registros oficiais ficam abaixo da realidade, porque boa parte das vítimas não registra ocorrência.

### Por que acontece

O golpe não explora uma falha técnica; explora a **pressa e a emoção**. O criminoso cria urgência ("minha conta foi bloqueada", "seu benefício vai ser suspenso", "preciso pagar isso hoje") para que a vítima aja antes de desconfiar. Quem recebe a mensagem até tem a quem perguntar, como o filho, o neto ou o banco, mas nem sempre essa pessoa está disponível no momento em que a decisão precisa ser tomada.

### Público

- **Principal:** pessoas idosas ou com pouca familiaridade digital, que usam o celular para mensagens e Pix, mas têm dificuldade de reconhecer sinais de fraude.
- **Secundário:** filhos, netos e cuidadores que querem proteger essas pessoas.

## Um exemplo de como acontece

> Cenário ilustrativo, montado a partir de padrões de golpe amplamente relatados. Nomes e números são fictícios.

Dona Lúcia, 67 anos, recebe no WhatsApp uma mensagem de um número desconhecido, com a foto do filho no perfil:

> _"Oi mãe, troquei de número, salva esse aqui. O outro deu problema."_

Uma hora depois:

> _"Mãe, tô com um problema aqui, preciso pagar um boleto hoje senão vai dar juros. Meu app do banco tá bloqueado. Consegue fazer um Pix de R$ 1.850 pra essa chave? Te devolvo amanhã."_

O texto não tem erros de português, a foto é do filho e o valor é crível. Ela não quer incomodar o filho no trabalho para confirmar, até porque, na cabeça dela, é com ele que está falando.

**Com o É golpe?**, ela tira um print da conversa e manda para o bot. Em segundos, recebe:

> 🔴 **Isso é golpe.**
>
> - A mensagem diz que é do seu filho, mas vem de um número novo, e o pedido de dinheiro chegou logo depois da troca.
> - Há pressa ("hoje", "senão vai dar juros"), para você agir sem conferir.
> - Diz que o app do banco está bloqueado, uma desculpa para ele não poder pagar sozinho.
> - A chave Pix está no nome de outra pessoa.
>
> **O que fazer agora:**
> 1. Não faça o Pix.
> 2. Ligue para o número antigo do seu filho e confirme com ele.
> 3. Se já tiver pago, ligue para o seu banco e peça a devolução pelo Pix.

Esse tipo de golpe causa prejuízos grandes: em fevereiro de 2026, um médico de Minas Gerais registrou boletim de ocorrência após perder mais de R$ 113 mil no golpe do falso parente.


## A solução

O **É golpe?** funciona onde a pessoa já está: numa conversa de mensagens. Não é preciso instalar nada novo nem aprender a usar um site.

### Como funciona

1. **A pessoa envia** o que recebeu: texto colado, print da conversa ou link. Se a pessoa mandar um áudio, o bot explica que, por enquanto, só entende texto e print.
2. **O bot extrai** do conteúdo o que importa: links, chaves Pix, linha digitável de boleto, telefones e quem a mensagem diz ser.
3. **O bot verifica fatos** que um chatbot comum não verifica:
   - idade do domínio e semelhança com sites de bancos, governo e lojas conhecidas (base local com **32 instituições bancárias e de pagamento** conferidas — domínios, telefones oficiais e códigos de compensação — além das marcas de governo, entregas e lojas; plataformas onde terceiros podem criar links de cobrança nunca recebem confirmação automática de link);
   - se o telefone para "ligar para a central" é o número oficial do banco (validado localmente na base bancária);
   - destino real de links encurtados;
   - presença em listas públicas de phishing;
   - no boleto, se o banco codificado na linha digitável bate com o emissor alegado.
4. **O bot responde** com um veredito em três níveis (🟢 seguro, 🟡 suspeito, 🔴 golpe), motivos ligados às evidências encontradas e um roteiro do que fazer agora. A síntese recupera o trecho completo da mensagem antes de citá-lo, para preservar negações. Os botões **"Já paguei"** e **"Já cliquei"** perguntam o que aconteceu: Pix, boleto, outro pagamento, apenas abertura do link ou informação de dados. A orientação sobre MED aparece apenas no caminho de Pix.

### Por que não simplesmente perguntar a um chatbot de IA?

| | Chatbot genérico | É golpe? |
|---|---|---|
| Verifica domínio, links e boleto | ❌ Opina com base no texto | ✅ Consulta fontes e regras verificáveis |
| Veredito | Pode inventar justificativas | Só afirma o que as verificações sustentam |
| O que fazer depois | Varia a cada resposta | Passos fixos e revisados, conforme o que a pessoa já fez |
| Precisão | Desconhecida | Medição real com 105 casos sintéticos, detalhada abaixo |
| Para quem não sabe formular a pergunta | Exige saber o que perguntar | Basta encaminhar ou mandar um print |

### Golpes cobertos

- Falso parente ("troquei de número")
- Falsa central de atendimento do banco (SMS ou mensagem que pede para ligar num número, como "compra aprovada, se não reconhece ligue para...")
- Taxa falsa de entrega (Correios, transportadoras, alfândega)
- Boleto adulterado
- Página falsa de governo ("valores a receber", benefícios)

### Privacidade

- Mensagens enviadas ao bot **não são armazenadas** depois da análise.
- Todos os exemplos usados no desenvolvimento e na demonstração são **sintéticos**: nenhum dado pessoal real de terceiros.
- Cada usuário pode fazer até **20 análises por hora**, e o bot inteiro até **300 por dia**, para evitar abuso e proteger o orçamento. Ao atingir o limite, o bot ainda responde com a orientação básica de segurança.

### Canais

- **Agora:** bot no Telegram, com uma landing page que explica o projeto e leva ao bot.
- **Próximo passo:** análise de áudio (por exemplo, a pessoa contando uma ligação suspeita), com transcrição antes da extração.
- **Próximo passo:** o mesmo bot no WhatsApp, onde está a maior parte do público-alvo. O núcleo de análise é separado do canal, então um novo canal é só um novo adaptador.

## Arquitetura

```
Telegram ──► Adaptador do canal ──► Núcleo de análise ──► Veredito
                                      │
                                      ├─ 1. Extração (modelo multimodal)
                                      ├─ 2. Sinais determinísticos
                                      └─ 3. Síntese do veredito
```

- **Adaptador do canal:** converte a mensagem do Telegram (texto, imagem) para um formato comum e devolve o veredito com botões.
- **Extração:** um modelo multimodal lê prints e textos e devolve dados estruturados.
- **Sinais determinísticos:** verificações em código, sem IA, que produzem evidências objetivas.
- **Síntese:** o modelo recebe as evidências e escreve o veredito em linguagem simples, sem afirmar nada que as evidências não sustentem.

### Formato do veredito

```json
{
  "nivel": "golpe",
  "tipo": "falso_parente",
  "motivos": [
    {
      "texto": "Pede Pix urgente logo depois de dizer que trocou de número",
      "evidencia": "Mensagem 1: 'troquei de número'; mensagem 2: pedido de Pix"
    }
  ],
  "o_que_fazer": [
    "Não faça o Pix",
    "Ligue para o número antigo do seu parente"
  ]
}
```

## Stack

| Camada | Tecnologia | Status |
|---|---|---|
| Canal | Bot API do Telegram | ✅ Decidido |
| Landing page | Página web estática que leva ao bot | ✅ Decidido |
| Animação da landing | GSAP (ScrollTrigger, `@gsap/react`) + Lenis (rolagem suave); desligada com "reduzir movimento" | ✅ Decidido |
| Linguagem | TypeScript | ✅ Decidido |
| Backend e site | Next.js (landing page + webhook do Telegram) | ✅ Decidido |
| Modelo multimodal | Claude Sonnet 5.5 em produção, escolhido no conjunto de avaliação (Claude Haiku 5.5 continua disponível via `MODELO_CLAUDE`) | ✅ Decidido |
| Transcrição de áudio | Fora do MVP | ➡️ Próximo passo |
| Consulta de domínios | RDAP (Registro.br para `.br`; bootstrap da IANA para as demais terminações), dispensado para domínios oficiais conferidos na base local | ✅ Decidido |
| Listas de phishing | Google Safe Browsing (principal) + feed comunitário do OpenPhish em `dados/openphish.json` (mantido vazio no repositório; baixado via `npm run atualizar-openphish` após conferência dos termos) | ✅ Decidido _(conferir termos de uso)_ |
| Hospedagem | Vercel, plano gratuito (conferir limite de tempo por requisição) | ✅ Decidido |
| Limite de análises por usuário | Upstash Redis, plano gratuito (só ID do usuário e contador) | ✅ Decidido |

## Avaliação

O conjunto tem 105 mensagens sintéticas: 60 esperadas como golpe, 10 como suspeitas e 35 como seguras. Ainda não há prints. Em 30/11/2026, após as últimas mudanças na síntese e no prompt, o núcleo foi avaliado diretamente com os dois modelos reais, sem passar pelo Telegram:

| Métrica | Claude Haiku 5.5 | Claude Sonnet 5.5 |
|---|---:|---:|
| Acerto geral (nível exato) | 66,7% (70/105) | 84,8% (89/105) |
| Golpes identificados como golpe | 96,7% (58/60) | 96,7% (58/60) |
| Mensagens legítimas identificadas como seguras | 8,6% (3/35) | 62,9% (22/35) |
| Golpes marcados como seguros | 0 | 0 |
| Falhas técnicas | 0 | 0 |

Os dois modelos empataram nos golpes, mas o Haiku mostrou excesso de respostas 🟡 para mensagens legítimas. Por isso, o bot em produção passou a usar o **Claude Sonnet 5.5**. Na mesma execução, o Sonnet custou cerca de US$ 0,015 por análise de texto, contra cerca de US$ 0,001 do Haiku. Nos dois modelos, dois golpes foram classificados como 🟡, incluindo um SMS de falsa central. O conjunto sintético não mede o desempenho com prints ou mensagens reais. Não existe avaliação completa anterior comparável para atribuir as divergências a esta mudança de prompt. Consulte a [análise desta execução](docs/avaliacao-pr6.md).

## Como usar

### Usando o bot

1. Abra o bot no Telegram: [@EGolpeBot](https://t.me/EGolpeBot)
2. Envie a mensagem suspeita: texto, print ou link.
3. Leia o veredito e siga os passos mostrados.
4. Se já pagou ou clicou, toque em **"Já paguei"** ou **"Já cliquei"** e escolha o que aconteceu. A escolha é sempre da pessoa; o bot não tenta adivinhar.

### Rodando localmente

```bash
# Node 20+
npm install
cp .env.example .env   # preencha as chaves
npm run dev                 # landing e webhook em http://localhost:3000
npm test                    # testes, sem rede
npm run typecheck           # checagem de tipos
npm run build               # build de produção
npm run atualizar-openphish # atualiza o feed local do OpenPhish
npm run avaliar             # avaliação (chama a API do Claude; gasta cota)
```

## Equipe

| Nome | Frente |
|---|---|
| Luiz Felipe Meneses Ferreira | Interface e experiência |
| Hanrry Julio Araujo Santos | Extração e síntese |
| Saylon da Rocha Batista | Sinais e integrações |
| Gustavo Neves Coelho | Avaliação, deploy e vídeo |

## Licença

Código aberto sob a [licença MIT](LICENSE): qualquer pessoa pode ler, executar, testar, modificar e reutilizar o código, desde que mantenha o aviso de copyright.

## Referências

- [Golpes sobem 430% desde 2018 e lideram crimes contra o patrimônio (Metrópoles, jul. 2026)](https://www.metropoles.com/brasil/golpes-sobem-430-desde-2018-anuario-seguranca-publica)
- [Estelionatos sobem 3,1%, e Brasil registra 258 golpes por hora em 2025 (Jovem Pan, jul. 2026)](https://jovempan.com.br/?p=263399)
- [Brasil teve 32 milhões de pessoas chantageadas por dados vazados em um ano (Jornal de Brasília, sobre a pesquisa Datafolha/FBSP)](https://jornaldebrasilia.com.br/noticias/brasil/brasil-teve-32-milhoes-de-pessoas-chantageadas-por-dados-vazados-em-um-ano-diz-pesquisa/)
- [Brasileiros que pagaram por produto não entregue (Metrópoles, sobre a pesquisa Datafolha/FBSP)](https://www.metropoles.com/sao-paulo/brasileiros-produto-nao-entregue)
- [Brasil tem 24 milhões de vítimas de golpes digitais e Pix falso (Agora RN)](https://agorarn.com.br/economia/brasil-tem-24-milhoes-de-vitimas-de-golpes-digitais-e-pix-falso-prejuizo-chega-a-r-29-bilhoes/)
- [Golpe do WhatsApp falso tira quase R$ 115 mil de brasileiro (TNH1, fev. 2026)](https://www.tnh1.com.br/tnh1-variedades/?p=15363)
