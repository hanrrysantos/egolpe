import Image from "next/image";
import { Fragment } from "react";
import { Balao, Celular, Veredito } from "./_landing/Celular";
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

const passos = [
  { titulo: "Encaminhe.", texto: "Recebeu algo estranho? Mande para o bot o texto, um print ou o link." },
  { titulo: "O bot confere.", texto: "Ele checa os fatos: o site, o link, o telefone e o boleto." },
  { titulo: "Você decide tranquilo.", texto: "Recebe o veredito em linguagem simples e o que fazer agora." },
];

const golpes = [
  { foto: "parente", alt: "Mãos segurando o celular", titulo: "Falso parente", canal: "WhatsApp", exemplo: "“Oi mãe, troquei de número. Preciso de um Pix hoje.”" },
  { foto: "central", alt: "Senhor falando ao telefone", titulo: "Falsa central do banco", canal: "SMS", exemplo: "“Compra aprovada. Se não reconhece, ligue para…”" },
  { foto: "entrega", alt: "Caixa de encomenda na porta de casa", titulo: "Taxa falsa de entrega", canal: "SMS", exemplo: "“Sua encomenda está retida. Pague R$ 9,90.”" },
  { foto: "boleto", alt: "Contas e calculadora sobre a mesa", titulo: "Boleto adulterado", canal: "E-mail", exemplo: "Parece certo, mas o dinheiro vai para outra pessoa." },
  { foto: "governo", alt: "Senhor usando o notebook", titulo: "Página falsa do governo", canal: "Site", exemplo: "“Você tem valores a receber. Pague a taxa.”" },
];

const confianca = [
  { titulo: "Confere fatos, não chuta.", texto: "Site, link, telefone e boleto: tudo checado em fontes verificáveis." },
  { titulo: "Na dúvida, avisa.", texto: "Quando não dá para ter certeza, diz “suspeito”. Nunca “seguro”." },
  { titulo: "Nada fica guardado.", texto: "A mensagem é analisada e descartada na hora." },
  { titulo: "Nunca pede seus dados.", texto: "Senha, código ou dados do banco: o bot jamais pede." },
];

const equipe = ["Luiz Felipe Meneses Ferreira", "Hanrry Julio Araujo Santos", "Saylon da Rocha Batista", "Gustavo Neves Coelho"];

export default function Home() {
  return (
    <>
      {/* Abertura: uma mensagem de golpe, a resposta "É golpe!" e a cortina sobe. Só aparece com animação ligada. */}
      <div className="intro" aria-hidden="true" data-intro>
        <div className="intro-conversa">
          <p className="intro-balao intro-recebida">Oi mãe, troquei de número. Faz um Pix pra mim hoje?</p>
          <p className="intro-balao intro-resposta">
            <span className="ponto" /> É golpe!
          </p>
        </div>
      </div>

      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="menu" data-menu>
        <div className="largura menu-linha">
          <a className="marca" href="#topo">
            É golpe<span>?</span>
          </a>
          <nav aria-label="Seções">
            <a href="#como">
              <small>01</small>Como funciona
            </a>
            <a href="#golpes">
              <small>02</small>Golpes
            </a>
            <a href="#confianca">
              <small>03</small>Segurança
            </a>
            <a href="#familias">
              <small>04</small>Famílias
            </a>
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
                Encaminhe a mensagem suspeita e descubra em segundos se é seguro, suspeito ou golpe. E o que fazer agora.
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
              <Celular>
                <span className="data-chip" data-bolha>
                  Hoje
                </span>
                <Balao de="bot" hora="10:40">
                  Oi! Recebeu algo estranho? Encaminhe aqui que eu confiro para você.
                </Balao>
                <Balao de="eu" hora="10:41" encaminhada="Contato novo">
                  Mãe, preciso pagar um boleto hoje senão vai dar juros. Faz um Pix de R$ 1.850 pra essa chave? Te devolvo amanhã.
                </Balao>
                <Balao de="bot" hora="10:41">
                  <Veredito
                    nivel="golpe"
                    titulo="Isso é golpe."
                    motivos={["Número novo pedindo dinheiro.", "Pressa: “hoje”, “senão vai dar juros”."]}
                    acao="não faça o Pix. Ligue para o número antigo do seu filho."
                  />
                </Balao>
                <span className="botao-inline" data-bolha>
                  Já paguei / já cliquei
                </span>
              </Celular>
            </div>
          </div>
        </section>

        {/* Faixa com um único dado */}
        <section className="dado" aria-label="O problema">
          <div className="largura dado-linha" data-revela>
            <strong>2,26 milhões</strong>
            <p>
              de golpes registrados no Brasil em 2025. Quem mais sofre é quem tem menos tempo para conferir.
              <cite>Anuário Brasileiro de Segurança Pública</cite>
            </p>
          </div>
        </section>

        {/* 2. Como funciona */}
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
                    <div className="telas">
                      <div className="tela" data-tela="0">
                        <Balao de="eu" hora="14:02" encaminhada="Banco">
                          Compra de R$ 2.390 aprovada. Se não reconhece, ligue 0800 000 1234.
                        </Balao>
                      </div>
                      <div className="tela" data-tela="1">
                        <Balao de="eu" hora="14:02" encaminhada="Banco">
                          Compra de R$ 2.390 aprovada. Se não reconhece, ligue 0800 000 1234.
                        </Balao>
                        <Balao de="bot" hora="14:02">
                          Conferindo o telefone, os links e as listas de golpes…
                        </Balao>
                      </div>
                      <div className="tela" data-tela="2">
                        <Balao de="eu" hora="14:02" encaminhada="Banco">
                          Compra de R$ 2.390 aprovada. Se não reconhece, ligue 0800 000 1234.
                        </Balao>
                        <Balao de="bot" hora="14:02">
                          <Veredito
                            nivel="suspeito"
                            titulo="Isso é suspeito."
                            motivos={["O número para ligar não é o oficial do banco."]}
                            acao="não ligue. Use o número do verso do seu cartão."
                          />
                        </Balao>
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

        {/* 3. Golpes */}
        <section className="secao" id="golpes" aria-labelledby="golpes-titulo">
          <div className="largura">
            <p className="rotulo" data-revela>
              Cobertura
            </p>
            <h2 id="golpes-titulo" className="titulo-grande" data-palavras>
              <Palavras texto="Os golpes que ele reconhece." />
            </h2>
            <ul className="golpes" data-grupo>
              {golpes.map((g) => (
                <li key={g.titulo} data-item>
                  <Foto
                    src={`/fotos/golpe-${g.foto}.jpg`}
                    alt={g.alt}
                    formato="16x9"
                    className="golpe-foto"
                    revela={false}
                    sizes="(min-width: 1024px) 30vw, (min-width: 641px) 50vw, 100vw"
                  />
                  <span className="etiqueta">{g.canal}</span>
                  <h3>{g.titulo}</h3>
                  <p>{g.exemplo}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. Por que confiar */}
        <section className="secao" id="confianca" aria-labelledby="confianca-titulo">
          <div className="largura">
            <p className="rotulo" data-revela>
              Segurança
            </p>
            <h2 id="confianca-titulo" className="titulo-grande" data-palavras>
              <Palavras texto="Feito para dar certeza, não susto." />
            </h2>
            <ul className="confianca" data-grupo>
              {confianca.map((c) => (
                <li key={c.titulo} data-item>
                  <h3>{c.titulo}</h3>
                  <p>{c.texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 5. Famílias */}
        <section className="secao familias" id="familias" aria-labelledby="familias-titulo">
          <div className="largura familias-caixa">
            <div>
              <h2 id="familias-titulo" className="titulo-grande" data-palavras>
                <Palavras texto="Você não pode estar lá toda hora. O É golpe? pode." />
              </h2>
              <p data-revela>Mande o bot para seus pais e avós. Uma regra só: na dúvida, encaminhe antes de pagar.</p>
              <div data-revela>
                <Compartilhar />
              </div>
            </div>
            <Foto src="/fotos/familias.jpg" alt="Casal de idosos acenando para o celular" formato="4x5" />
          </div>
        </section>

        {/* 6. Chamada final */}
        <section className="secao final" aria-labelledby="final">
          <div className="final-fundo" aria-hidden="true">
            <div className="final-fundo-camada" data-foto-camada>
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
          <p>Feito por {equipe.join(", ").replace(/, ([^,]*)$/, " e $1")}.</p>
          <p>
            Hack Brasil 2026 · Código aberto (MIT) · <a href={REPO}>GitHub</a> · Exemplos fictícios, fotos ilustrativas do Unsplash.
          </p>
        </div>
      </footer>

      <Movimento />
    </>
  );
}
