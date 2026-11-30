import { describe, expect, it } from "vitest";
import { impedimentosDeSeguro } from "@/src/nucleo/guardas";
import type { ContextoSinais, Evidencia, Extracao, Marca } from "@/src/nucleo/tipos";
import { criarSinais, verificarSinais } from "./index";
import { ehEncurtador, normalizarLink } from "./links";
import { analisarHost, MARCAS } from "./marcas";
import { FEED_OPENPHISH, hostCompartilhado } from "./sinais-listas";

const DNS_PUBLICO = async () => ["93.184.216.34"];

function extracao(p: Partial<Extracao> = {}): Extracao {
  return {
    links: [],
    chavesPix: [],
    linhasDigitaveis: [],
    telefones: [],
    pedeDinheiro: false,
    pedeDadosSensiveis: false,
    urgencia: [],
    trechos: [],
    tipoProvavel: "nenhum",
    tentativaDeManipulacao: false,
    ...p,
  };
}

const f404 = (async () => new Response("{}", { status: 404 })) as unknown as typeof fetch;
const ctxDe = (f: typeof fetch = f404): ContextoSinais => ({
  fetch: f,
  agora: () => new Date("2026-11-30T12:00:00Z"),
  timeoutMs: 5000,
  dns: DNS_PUBLICO,
});
const por = (evs: Evidencia[], id: Evidencia["sinal"]) => evs.filter((e) => e.sinal === id);

describe("base de links (dados/marcas.json e dados/openphish.json)", () => {
  it("marcas conferidas têm fonte oficial e domínios válidos; govbr exige host exato", () => {
    const naoBancos = MARCAS.filter((m) => m.categoria !== "banco");
    expect(naoBancos.length).toBeGreaterThanOrEqual(25);
    const ids = new Set<string>();

    for (const m of naoBancos) {
      expect(ids.has(m.id), `id duplicado: ${m.id}`).toBe(false);
      ids.add(m.id);
      expect(m.dominios.length, `${m.id} precisa ter ao menos um domínio`).toBeGreaterThan(0);
      for (const d of m.dominios) {
        expect(d).toBe(d.toLowerCase());
        expect(d).not.toMatch(/^https?:\/\//);
        expect(d).not.toContain("/");
      }
      if (m.conferido) {
        expect(m.fonte, `${m.id} conferido precisa ter fonte oficial`).toMatch(/^https:\/\//);
      }
    }

    // Correções de categoria, host exato no gov.br, domínios secundários não conferidos e Detrans estaduais
    expect(MARCAS.find((m) => m.id === "serasa")?.categoria).toBe("outro");
    expect(MARCAS.find((m) => m.id === "govbr")?.somenteHostExato).toBe(true);
    expect(MARCAS.find((m) => m.id === "detran")?.conferido).toBe(false);
    expect(analisarHost("www.detran.sc.gov.br", MARCAS)).toMatchObject({ tipo: "oficial", marca: { id: "detran" } });
    expect(analisarHost("www.azulcargoexpress.com.br", MARCAS)).toMatchObject({ tipo: "oficial", marca: { id: "azulcargo" } });
    expect(analisarHost("www.correios.com.br", MARCAS)).toMatchObject({ tipo: "oficial", marca: { id: "correios" } });
    // Domínios secundários conhecidos NÃO viram imitação, mas tampouco geram confirmação
    for (const h of ["www.amazon.com", "www.mercadolivre.com", "www.mercadolibre.com", "www.americanas.com", "www.magalu.com"]) {
      expect(analisarHost(h, MARCAS).tipo, h).toBe("oficial");
    }
  });

  it("dados/openphish.json não versiona URLs reais de terceiros no repositório", () => {
    expect(Array.isArray(FEED_OPENPHISH)).toBe(true);
    expect(FEED_OPENPHISH).toHaveLength(0);
  });
});

describe("validações reforçadas de links", () => {
  const marcasBase: Marca[] = [
    {
      id: "caixa", nome: "Caixa Econômica Federal", nomePopular: "Caixa", categoria: "banco",
      dominios: ["caixa.gov.br"], palavrasChave: ["caixa"], telefones: [], codigoBanco: "104", conferido: true,
    },
    {
      id: "itau", nome: "Itaú", nomePopular: "Itaú", categoria: "banco",
      dominios: ["itau.com.br"], palavrasChave: ["itau"], telefones: [], codigoBanco: "341", conferido: false,
    },
    {
      id: "govbr", nome: "Portal gov.br", nomePopular: "gov.br", categoria: "governo",
      dominios: ["gov.br", "sso.acesso.gov.br"], somenteHostExato: true, palavrasChave: ["govbr"], telefones: [], conferido: true,
    },
    {
      id: "inss", nome: "INSS", nomePopular: "INSS", categoria: "governo",
      dominios: ["inss.gov.br"], palavrasChave: ["inss"], telefones: [], conferido: true,
    },
    {
      id: "correios", nome: "Correios", nomePopular: "Correios", categoria: "entrega",
      dominios: ["correios.com.br"], palavrasChave: ["correios"], telefones: [], conferido: true,
    },
    {
      id: "shopee", nome: "Shopee", nomePopular: "Shopee", categoria: "loja",
      dominios: ["shopee.com.br"], palavrasChave: ["shopee"], telefones: [], conferido: true,
    },
    {
      id: "amazon", nome: "Amazon", nomePopular: "Amazon", categoria: "loja",
      dominios: ["amazon.com.br"], dominiosNaoConferidos: ["amazon.com"], palavrasChave: ["amazon"], telefones: [], conferido: true,
    },
  ];

  const rodar = (e: Extracao, f: typeof fetch = f404) =>
    verificarSinais(e, ctxDe(f), criarSinais({ marcas: marcasBase, dns: DNS_PUBLICO, chaveSafeBrowsing: () => undefined, feedOpenPhish: [] }));

  it("normalizarLink remove caracteres invisíveis e controles bidirecionais (incluindo U+202E)", () => {
    expect(normalizarLink("https://ca\u200Bixa-golpe.test/entrar\uFEFF")?.href).toBe("https://caixa-golpe.test/entrar");
    expect(normalizarLink("https://go\u2060lpe\u180E.test/\u200E\u200F\u202Eabc")?.href).toBe("https://golpe.test/abc");
    expect(normalizarLink("bit.ly/\u00ADabc")?.href).toBe("http://bit.ly/abc");
  });

  it("reconhece encurtadores populares no Brasil e exclui hosts não confirmados", () => {
    for (const host of ["shre.ink", "abre.ai", "l1nq.com", "encr.pw", "curt.link", "dub.sh"]) {
      expect(ehEncurtador(host), host).toBe(true);
    }
    expect(ehEncurtador("bitly.cx")).toBe(false);
    expect(ehEncurtador("tinyurl.is")).toBe(false);
  });

  it("subdomínio arbitrário *.gov.br (ex.: prefeitura invadida) NÃO recebe confirmação nem libera 🟢", async () => {
    const e = extracao({ links: ["https://prefeitura-hackeada.sp.gov.br/caixa/login"] });
    const ev = await rodar(e);
    expect(por(ev, "dominio_oficial").some((x) => x.resultado === "confirmacao")).toBe(false);
    expect(impedimentosDeSeguro(ev, e)).toContain("link_nao_confirmado");

    // Já os hosts federais exatos do gov.br são confirmados normalmente
    const eOficial = extracao({ links: ["https://www.gov.br/receitafederal", "https://sso.acesso.gov.br/login"] });
    const evOficial = await rodar(eOficial);
    expect(por(evOficial, "dominio_oficial")).toHaveLength(2);
    expect(por(evOficial, "dominio_oficial").every((x) => x.resultado === "confirmacao")).toBe(true);
    expect(por(evOficial, "dominio_oficial")[0]?.descricao).toBe("o link é do site oficial do gov.br");
  });

  it("detecta URL com truque de credenciais (@) como alerta forte", async () => {
    const ev = await rodar(extracao({ links: ["https://caixa.gov.br@golpe.test/entrar"] }));
    const e = por(ev, "dominio_oficial")[0]!;
    expect(e).toMatchObject({ resultado: "alerta", forca: "forte" });
    expect(e.descricao).toContain("golpe.test");
  });

  it("IP público gera alerta forte; IP privado/local (incl. CGNAT, 0.0.0.0 e IPv6 mapeado) gera alerta moderado", async () => {
    const evPublico = await rodar(extracao({ links: ["http://203.0.113.5/login"] }));
    const ePub = por(evPublico, "dominio_oficial")[0]!;
    expect(ePub).toMatchObject({ resultado: "alerta", forca: "forte", alvo: "203.0.113.5" });
    expect(ePub.descricao).toContain("endereço IP");

    for (const url of ["http://192.168.0.1/", "http://100.64.1.1/", "http://0.0.0.0/", "http://[::ffff:192.168.0.1]/"]) {
      const evPrivado = await rodar(extracao({ links: [url] }));
      const ePriv = por(evPrivado, "dominio_oficial")[0]!;
      expect(ePriv, url).toMatchObject({ resultado: "alerta", forca: "moderada" });
      expect(ePriv.descricao, url).toContain("rede local");
    }
  });

  it("domínio em dominiosNaoConferidos não gera alerta de imitação, não confirma nem pula RDAP", async () => {
    const chamadas: string[] = [];
    const f = (async (input: string | URL | Request) => {
      chamadas.push(String(input instanceof Request ? input.url : input));
      return new Response("{}", { status: 404 });
    }) as typeof fetch;
    const e = extracao({ links: ["https://www.amazon.com/dp/123"] });
    const ev = await rodar(e, f);
    expect(por(ev, "semelhanca_dominio")).toHaveLength(0);
    expect(por(ev, "dominio_oficial")[0]).toMatchObject({ resultado: "sem_resultado", marca: "amazon" });
    expect(impedimentosDeSeguro(ev, e)).toContain("link_nao_confirmado");
    expect(chamadas.some((u) => u.includes("rdap"))).toBe(true);
  });

  it("alerta em conflito real de marcas e aplica concordância correta (dos Correios, do gov.br)", async () => {
    const ev = await rodar(
      extracao({
        links: ["https://www.correios.com.br/"],
        remetente: { descricao: "Caixa", marca: "Caixa", trocouDeNumero: false },
      }),
    );
    const e = por(ev, "dominio_oficial")[0]!;
    expect(e).toMatchObject({ resultado: "alerta", forca: "moderada", marca: "caixa" });
    expect(e.descricao).toContain("dos Correios");
  });

  it("aceita relações legítimas entre marcas (governo<->governo, loja<->entrega, entrega->governo)", async () => {
    // gov.br -> inss.gov.br
    const evGov = await rodar(
      extracao({
        links: ["https://www.inss.gov.br/"],
        remetente: { descricao: "gov.br", marca: "gov.br", trocouDeNumero: false },
      }),
    );
    expect(por(evGov, "dominio_oficial")[0]).toMatchObject({ resultado: "confirmacao", marca: "inss" });

    // INSS -> gov.br
    const evInss = await rodar(
      extracao({
        links: ["https://www.gov.br/inss/"],
        remetente: { descricao: "INSS", marca: "INSS", trocouDeNumero: false },
      }),
    );
    expect(por(evInss, "dominio_oficial")[0]).toMatchObject({ resultado: "confirmacao", marca: "govbr" });

    // Shopee -> rastreamento.correios.com.br
    const evLoja = await rodar(
      extracao({
        links: ["https://rastreamento.correios.com.br/"],
        remetente: { descricao: "Shopee", marca: "Shopee", trocouDeNumero: false },
      }),
    );
    expect(por(evLoja, "dominio_oficial")[0]).toMatchObject({ resultado: "confirmacao", marca: "correios" });
    expect(por(evLoja, "dominio_oficial")[0]?.descricao).toBe("o link é do site oficial dos Correios");

    // Correios -> gov.br/receitafederal (Remessa Conforme)
    const evRemessa = await rodar(
      extracao({
        links: ["https://www.gov.br/receitafederal"],
        remetente: { descricao: "Correios", marca: "Correios", trocouDeNumero: false },
      }),
    );
    expect(por(evRemessa, "dominio_oficial")[0]).toMatchObject({ resultado: "confirmacao", marca: "govbr" });
  });

  it("domínio de marca NÃO conferida continua consultando RDAP (não pula idade_dominio)", async () => {
    const chamadas: string[] = [];
    const f = (async (input: string | URL | Request) => {
      chamadas.push(String(input instanceof Request ? input.url : input));
      return new Response("{}", { status: 404 });
    }) as typeof fetch;
    const ev = await rodar(extracao({ links: ["https://itau.com.br/"] }), f);
    expect(chamadas.some((u) => u.includes("rdap.registro.br/domain/itau.com.br"))).toBe(true);
    expect(por(ev, "idade_dominio")).toHaveLength(1);
  });

  it("reconhece novos hosts de hospedagem compartilhada para evitar falso positivo no OpenPhish", () => {
    for (const h of ["linktr.ee", "meu-site.carrd.co", "teste.webflow.io", "app.supabase.co", "empresa.sharepoint.com"]) {
      expect(hostCompartilhado(h), h).toBe(true);
    }
    expect(hostCompartilhado("site-proprio-golpe.test")).toBe(false);
  });
});
