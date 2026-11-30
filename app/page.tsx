import Image from "next/image";
import { Fragment } from "react";
import { Celular, Veredito } from "./_landing/Celular";
import { Compartilhar } from "./_landing/Compartilhar";
import { Foto } from "./_landing/Foto";
import { IconeTelegram } from "./_landing/Icones";
import { Movimento } from "./_landing/Movimento";

const BOT = "https://t.me/EGolpeBot";
const REPO = "https://github.com/hanrrysantos/egolpe";

/** Quebra o texto em palavras para a revelação palavra a palavra. */
function Palavras({ texto }: { texto: string }) {
  return texto.split(" ").map((p, i) => (
    <Fragment key={i}>
      <span className="mascara">
        <span className="palavra">{p}</span>
      </span>{" "}
    </Fragment>
  ));
}

function BotaoBot({ children = "Abrir o bot no Telegram", magnetico = false }: { children?: string; magnetico?: boolean }) {
  return (
    <a className="botao" href={BOT} data-magnetico={magnetico || undefined}>
      <IconeTelegram />
      {children}
    </a>
  );
}

const numeros = [
  { valor: 2.26, casas: 2, sufixo: " milhões", legenda: "de estelionatos registrados no Brasil em 2025", fonte: "Anuário Brasileiro de Segurança Pública" },
  { valor: 430, prefixo: "+", sufixo: "%", legenda: "de alta desde 2018, quando a série começou", fonte: "Anuário Brasileiro de Segurança Pública" },
  { valor: 33, sufixo: "%", legenda: "dos brasileiros já perderam dinheiro com fraude digital: 1 em cada 3", fonte: "Datafolha / FBSP, 2024-2025" },
  { valor: 1198, prefixo: "R$ ", legenda: "de prejuízo médio por vítima de golpe de Pix ou boleto", fonte: "Datafolha / FBSP, 2024-2025" },
];

const urgencias = ["“Preciso pagar isso hoje.”", "“Sua conta foi bloqueada.”", "“Seu benefício vai ser suspenso.”", "“Últimas horas para resgatar.”", "“Não conta pra ninguém, tá?”"];

const passos = [
  { titulo: "Encaminhe.", texto: "Recebeu algo estranho? Mande para o bot: o texto, um print da conversa ou o link." },
  { titulo: "O bot confere.", texto: "Ele lê a mensagem e checa os fatos: o site, o link, o telefone, o boleto." },
  { titulo: "Você decide com segurança.", texto: "Recebe o veredito em linguagem simples, os motivos e o passo a passo do que fazer." },
];

const sinais = [
  { alvo: "link", titulo: "Link encurtado", texto: "Descobre para onde o link leva de verdade, sem abrir a página." },
  { alvo: "site", titulo: "Idade do site", texto: "Um site criado há 3 dias fingindo ser um banco é um alerta." },
  { alvo: "site", titulo: "Imitação de marca", texto: "Compara o endereço com os sites oficiais de cerca de 40 bancos, órgãos do governo e lojas." },
  { alvo: "site", titulo: "Listas de golpes", texto: "Consulta listas públicas de sites de phishing." },
  { alvo: "telefone", titulo: "Telefone da central", texto: "Confere se o número é o oficial do banco." },
  { alvo: "", titulo: "Boleto", texto: "Verifica se o banco escrito nos números bate com quem diz ter emitido." },
];

const golpes = [
  { foto: "parente", alt: "Mãos segurando o celular", titulo: "Falso parente", canal: "WhatsApp", exemplo: "“Oi mãe, troquei de número. Preciso de um Pix hoje.”", pista: "Número novo + pedido de dinheiro" },
  { foto: "central", alt: "Senhor falando ao telefone", titulo: "Falsa central do banco", canal: "SMS", exemplo: "“Compra de R$ 2.390 aprovada. Se não reconhece, ligue para…”", pista: "Telefone que não é o oficial" },
  { foto: "entrega", alt: "Caixa de encomenda na porta de casa", titulo: "Taxa falsa de entrega", canal: "SMS", exemplo: "“Sua encomenda está retida. Pague R$ 9,90 para liberar.”", pista: "Site criado há poucos dias" },
  { foto: "boleto", alt: "Contas e calculadora sobre a mesa", titulo: "Boleto adulterado", canal: "E-mail", exemplo: "Parece certo, mas o dinheiro vai para outra pessoa.", pista: "Banco do código não bate com o emissor" },
  { foto: "governo", alt: "Senhor usando o notebook", titulo: "Página falsa do governo", canal: "Site", exemplo: "“Você tem valores a receber. Pague a taxa para liberar.”", pista: "Endereço imita o gov.br" },
];

const comparacao = [
  { item: "Confere site, link e boleto", outro: "Opina pelo texto", nosso: "Consulta fontes verificáveis" },
  { item: "Veredito", outro: "Pode inventar justificativas", nosso: "Só afirma o que consegue mostrar" },
  { item: "O que fazer depois", outro: "Muda a cada resposta", nosso: "Passos fixos para cada golpe" },
  { item: "Para quem não sabe perguntar", outro: "Exige saber o que perguntar", nosso: "Basta encaminhar ou mandar um print" },
];

const equipe = [
  { nome: "Luiz Felipe Meneses Ferreira", frente: "Interface e experiência" },
  { nome: "Hanrry Julio Araujo Santos", frente: "Extração e síntese" },
  { nome: "Saylon da Rocha Batista", frente: "Sinais e integrações" },
  { nome: "Gustavo Neves Coelho", frente: "Avaliação, deploy e vídeo" },
];

export default function Home() {
  return (
    <>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="menu" data-menu>
        <div className="largura menu-linha">
          <a className="marca" href="#topo">
            É golpe<span>?</span>
          </a>
          <nav aria-label="Seções">
            <a href="#como">Como funciona</a>
            <a href="#golpes">Golpes</a>
            <a href="#privacidade">Privacidade</a>
            <a href="#equipe">Equipe</a>
          </nav>
          <a className="botao botao-pequeno" href={BOT}>
            <IconeTelegram />
            Testar<span className="some-no-pequeno"> no Telegram</span>
          </a>
        </div>
      </header>

      <main id="conteudo">
        {/* 1. Hero */}
        <section className="hero" id="topo" data-mouse>
          <div className="largura hero-grade">
            <div className="hero-texto">
              <p className="selo" data-hero-item>
                Hack Brasil 2026 · Cibersegurança
              </p>
              <h1 data-linhas>
                <span className="mascara">
                  <span className="linha">Antes do Pix,</span>
                </span>{" "}
                <span className="mascara">
                  <span className="linha">
                    a pergunta <em>certa.</em>
                  </span>
                </span>
              </h1>
              <p className="lema" data-hero-item>
                Encaminhe a mensagem suspeita para o É golpe? e receba, em segundos, um veredito claro: seguro, suspeito ou golpe. Com o
                motivo e o que fazer agora.
              </p>
              <div className="acoes" data-hero-item>
                <BotaoBot />
                <a className="link-seta" href="#como">
                  Ver como funciona <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>

            <div className="hero-celular" data-profundidade="0.03">
              <Foto src="/fotos/hero-a.jpg" alt="" formato="4x5" className="hero-foto hero-foto-a" revela={false} sizes="16rem" />
              <Foto src="/fotos/hero-b.jpg" alt="" formato="4x5" className="hero-foto hero-foto-b" revela={false} sizes="15rem" />
              <Celular titulo="Contato novo">
                <p className="bolha bolha-recebida" data-bolha>
                  Oi mãe, troquei de número, salva esse aqui. O outro deu problema.
                </p>
                <p className="bolha bolha-recebida" data-bolha>
                  Mãe, preciso pagar um boleto hoje senão vai dar juros. Consegue fazer um Pix de R$ 1.850 pra essa chave? Te devolvo amanhã.
                </p>
              </Celular>
              <div className="hero-veredito" data-hero-veredito>
                <Veredito>
                  <p className="veredito-nivel">
                    <span className="ponto" /> Isso é golpe.
                  </p>
                  <ul>
                    <li>Número novo pedindo dinheiro logo depois da troca.</li>
                    <li>Pressa: “hoje”, “senão vai dar juros”.</li>
                  </ul>
                  <p className="veredito-acao">Não faça o Pix. Ligue para o número antigo do seu filho.</p>
                </Veredito>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Números */}
        <section className="secao" aria-labelledby="problema">
          <div className="largura">
            <div className="com-foto">
              <div>
                <p className="rotulo" data-revela>
                  O problema
                </p>
                <h2 id="problema" className="titulo-grande" data-palavras>
                  <Palavras texto="O golpe digital virou o crime contra o patrimônio mais comum do Brasil." />
                </h2>
              </div>
              <Foto src="/fotos/problema.jpg" alt="Senhora segurando o celular e um cartão de crédito" formato="4x5" />
            </div>
            <ul className="numeros" data-grupo>
              {numeros.map((n) => (
                <li key={n.legenda} data-item>
                  <strong
                    className="numero"
                    data-contador={n.valor}
                    data-casas={n.casas ?? 0}
                    data-prefixo={n.prefixo ?? ""}
                    data-sufixo={n.sufixo ?? ""}
                  >
                    {n.prefixo}
                    {n.valor.toLocaleString("pt-BR", { minimumFractionDigits: n.casas ?? 0 })}
                    {n.sufixo}
                  </strong>
                  <span>{n.legenda}</span>
                  <cite>{n.fonte}</cite>
                </li>
              ))}
            </ul>
            <p className="fecho" data-revela>
              E esses são só os casos registrados. Muita gente não denuncia.
            </p>
          </div>
        </section>

        {/* 3. A pressa */}
        <section className="secao pressa" aria-labelledby="pressa">
          <div className="largura">
            <p className="rotulo" data-revela>
              Por que acontece
            </p>
            <h2 id="pressa" className="titulo-grande" data-palavras>
              <Palavras texto="O golpe não ataca o celular. Ataca a pressa." />
            </h2>
          </div>
          <div className="faixa" aria-hidden="true">
            <div className="faixa-trilho" data-faixa>
              {[...urgencias, ...urgencias].map((u, i) => (
                <span key={i}>{u}</span>
              ))}
            </div>
          </div>
          <div className="sangra" data-sangra>
            <Foto
              src="/fotos/pressa.jpg"
              alt="Pessoa olhando o celular com pressa"
              formato="16x9"
              className="foto-sangra"
              revela={false}
              sizes="100vw"
            />
          </div>
          <div className="largura pressa-texto">
            <p data-revela>
              O golpista cria urgência para você agir antes de desconfiar. Quem poderia ajudar, um filho, um neto, o banco, nem sempre está por
              perto naquela hora.
            </p>
            <p className="destaque" data-palavras>
              <Palavras texto="O É golpe? está. A qualquer hora, em segundos." />
            </p>
          </div>
        </section>

        {/* 4. Como funciona */}
        <section className="secao" id="como" aria-labelledby="como-titulo">
          <div className="largura">
            <p className="rotulo" data-revela>
              Como funciona
            </p>
            <h2 id="como-titulo" className="titulo-grande" data-palavras>
              <Palavras texto="Três passos. Nenhum aplicativo novo." />
            </h2>
            <div className="como-grade">
              <div className="como-celular">
                <div className="fixo">
                  <Celular>
                    <div className="telas" data-telas>
                      <div className="tela" data-tela="0">
                        <p className="bolha bolha-enviada">
                          <small>Encaminhada</small>
                          Compra de R$ 2.390 aprovada. Se não reconhece, ligue 0800 000 1234.
                        </p>
                      </div>
                      <div className="tela" data-tela="1">
                        <p className="bolha bolha-recebida">Conferindo a mensagem…</p>
                        <ul className="checagem">
                          <li>Telefone da central</li>
                          <li>Site e links</li>
                          <li>Listas de golpes</li>
                        </ul>
                      </div>
                      <div className="tela" data-tela="2">
                        <Veredito nivel="suspeito">
                          <p className="veredito-nivel">
                            <span className="ponto" /> Isso é suspeito.
                          </p>
                          <ul>
                            <li>O número para ligar não é o oficial do banco.</li>
                          </ul>
                          <p className="veredito-acao">Não ligue. Use o número do verso do seu cartão.</p>
                        </Veredito>
                      </div>
                    </div>
                  </Celular>
                </div>
              </div>
              <ol className="passos">
                {passos.map((p, i) => (
                  <li key={p.titulo} data-passo={i}>
                    <span className="passo-num">0{i + 1}</span>
                    <h3>{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 5. Por baixo do capô */}
        <section className="secao escura" aria-labelledby="capo">
          <div className="largura">
            <p className="rotulo" data-revela>
              Por baixo do capô
            </p>
            <h2 id="capo" className="titulo-grande" data-palavras>
              <Palavras texto="Não é um palpite. É uma verificação." />
            </h2>
            <p className="intro" data-revela>
              Um chatbot comum opina a partir do texto. O É golpe? extrai o que importa da mensagem e confere cada item em fontes verificáveis.
            </p>
            <div className="capo-grade">
              <div className="capo-mensagem">
                <div className="fixo">
                  <div className="sms">
                    <p className="sms-de">SMS · Banco Brasa</p>
                    <p>
                      BANCO BRASA: compra de R$ 2.390,00 aprovada no cartão final 4421. Se não reconhece, ligue{" "}
                      <mark data-marca="telefone">0800 000 1234</mark> ou cancele em <mark data-marca="link">encurta.la/x7Kq2</mark>
                    </p>
                    <p className="sms-destino">
                      O link leva para <mark data-marca="site">bancobrasa-seguranca.com</mark>
                    </p>
                  </div>
                  <p className="legenda">Exemplo fictício.</p>
                </div>
              </div>
              <ul className="sinais">
                {sinais.map((s) => (
                  <li key={s.titulo} data-sinal={s.alvo}>
                    <h3>{s.titulo}</h3>
                    <p>{s.texto}</p>
                  </li>
                ))}
              </ul>
            </div>
            <p className="selo-final" data-revela>
              Quando não dá para ter certeza, ele diz <strong className="cor-suspeito">“suspeito”</strong>. Nunca <strong>“seguro”</strong>.
            </p>
          </div>
        </section>

        {/* 6. Golpes */}
        <section className="secao" id="golpes" aria-labelledby="golpes-titulo">
          <div className="largura">
            <p className="rotulo" data-revela>
              Cobertura
            </p>
            <h2 id="golpes-titulo" className="titulo-grande" data-palavras>
              <Palavras texto="Os golpes que mais fazem vítimas." />
            </h2>
            <ul className="golpes" data-grupo>
              {golpes.map((g, i) => (
                <li key={g.titulo} data-item>
                  <Foto
                    src={`/fotos/golpe-${g.foto}.jpg`}
                    alt={g.alt}
                    formato="16x9"
                    className="golpe-foto"
                    revela={false}
                    sizes="(min-width: 1024px) 30vw, (min-width: 641px) 50vw, 100vw"
                  />
                  <span className="golpe-topo">
                    <span className="golpe-num">0{i + 1}</span>
                    <span className="etiqueta">{g.canal}</span>
                  </span>
                  <h3>{g.titulo}</h3>
                  <p className="golpe-exemplo">{g.exemplo}</p>
                  <p className="golpe-pista">
                    <span className="ponto" /> {g.pista}
                  </p>
                </li>
              ))}
            </ul>
            <p className="legenda" data-revela>
              Exemplos fictícios.
            </p>
          </div>
        </section>

        {/* 7. Comparação */}
        <section className="secao" aria-labelledby="comparacao">
          <div className="largura">
            <p className="rotulo" data-revela>
              Por que não um chatbot qualquer
            </p>
            <h2 id="comparacao" className="titulo-grande" data-palavras>
              <Palavras texto="Feito para uma única pergunta. E para respondê-la bem." />
            </h2>
            <div className="tabela-rolagem">
              <table className="tabela" data-tabela>
                <thead>
                  <tr>
                    <td />
                    <th scope="col">Chatbot genérico</th>
                    <th scope="col" className="nosso">
                      É golpe?
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparacao.map((c) => (
                    <tr key={c.item}>
                      <th scope="row">{c.item}</th>
                      <td>{c.outro}</td>
                      <td className="nosso">{c.nosso}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 8. Já caiu */}
        <section className="secao" aria-labelledby="caiu">
          <div className="largura caiu">
            <Foto src="/fotos/caiu.jpg" alt="Mulher falando ao telefone, preocupada" formato="4x5" />
            <div>
              <p className="rotulo" data-revela>
                Já pagou ou já clicou?
              </p>
              <h2 id="caiu" className="titulo-grande" data-palavras>
              <Palavras texto="Ainda dá para agir." />
            </h2>
              <p data-revela>
                Depois do veredito, toque no botão de <strong>quem já pagou ou já clicou</strong>. O bot mostra o passo a passo.
              </p>
            <ol className="roteiro" data-grupo>
              <li data-item>Falar com o banco pelo número do verso do cartão.</li>
              <li data-item>Pedir a devolução do Pix (MED).</li>
              <li data-item>Registrar boletim de ocorrência.</li>
              <li data-item>Trocar as senhas.</li>
            </ol>
            </div>
          </div>
        </section>

        {/* 9. Privacidade */}
        <section className="secao" id="privacidade" aria-labelledby="privacidade-titulo">
          <div className="largura">
            <p className="rotulo" data-revela>
              Privacidade
            </p>
            <h2 id="privacidade-titulo" className="titulo-grande" data-palavras>
              <Palavras texto="Sua conversa não fica com a gente." />
            </h2>
            <ul className="privacidade" data-grupo>
              <li data-item>
                <strong className="priv-num">0</strong>
                <h3>mensagens guardadas</h3>
                <p>A mensagem é analisada e descartada na hora.</p>
              </li>
              <li data-item>
                <strong className="priv-num">0</strong>
                <h3>senhas pedidas</h3>
                <p>O bot jamais pede senha, código ou dados do banco.</p>
              </li>
              <li data-item>
                <strong className="priv-num">20</strong>
                <h3>análises por hora</h3>
                <p>É o limite por pessoa, para ninguém abusar do bot.</p>
              </li>
            </ul>
          </div>
        </section>

        {/* 10. Famílias */}
        <section className="secao familias" aria-labelledby="familias">
          <div className="largura familias-caixa com-foto">
            <div>
              <h2 id="familias" className="titulo-grande" data-palavras>
                <Palavras texto="Você não pode estar lá toda hora. O É golpe? pode." />
              </h2>
              <p data-revela>
                Mande o link do bot para seus pais e avós. Ensine uma única coisa: na dúvida, encaminhe antes de pagar.
              </p>
              <div data-revela>
                <Compartilhar />
              </div>
            </div>
            <Foto src="/fotos/familias.jpg" alt="Casal de idosos acenando para o celular" formato="4x5" />
          </div>
        </section>

        {/* 11. Chamada final */}
        <section className="secao escura final" aria-labelledby="final">
          <div className="final-fundo" aria-hidden="true">
            <div className="final-fundo-camada" data-fundo-camada>
              <Image src="/fotos/final.jpg" alt="" fill sizes="100vw" />
            </div>
          </div>
          <div className="largura">
            <h2 id="final" className="titulo-enorme" data-palavras>
              <Palavras texto="Na dúvida, pergunte antes de pagar." />
            </h2>
            <div data-revela>
              <BotaoBot magnetico />
            </div>
            <p className="nota" data-revela>
              Se você já pagou, ligue agora para o seu banco pelo número no verso do cartão.
            </p>
          </div>
        </section>

        {/* 12. Equipe */}
        <section className="secao" id="equipe" aria-labelledby="equipe-titulo">
          <div className="largura">
            <h2 id="equipe-titulo" className="titulo-grande" data-palavras>
              <Palavras texto="Quem fez" />
            </h2>
            <ul className="equipe" data-grupo>
              {equipe.map((p) => (
                <li key={p.nome} data-item>
                  <span className="avatar" aria-hidden="true">
                    {p.nome.split(" ")[0]?.[0]}
                    {p.nome.split(" ").at(-1)?.[0]}
                  </span>
                  <strong>{p.nome}</strong>
                  <span>{p.frente}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="rodape">
        <p className="largura rodape-marca" aria-hidden="true" data-marca-rodape>
          {[..."É golpe?"].map((l, i) =>
            l === " " ? (
              " "
            ) : (
              <span key={i} className={l === "?" ? "letra letra-acento" : "letra"}>
                {l}
              </span>
            ),
          )}
        </p>
        <div className="largura rodape-linha">
          <span className="marca">
            É golpe<span>?</span>
          </span>
          <span>Hack Brasil 2026 · Código aberto (MIT)</span>
          <a href={REPO}>GitHub</a>
          <span>Todos os exemplos desta página são fictícios. Fotos ilustrativas do Unsplash.</span>
        </div>
      </footer>

      <Movimento />
    </>
  );
}
