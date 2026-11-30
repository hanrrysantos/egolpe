import { describe, expect, it } from "vitest";
import { impedimentosDeSeguro } from "@/src/nucleo/guardas";
import type { ContextoSinais, Evidencia, Extracao, Marca } from "@/src/nucleo/tipos";
import { criarSinais, verificarSinais } from "./index";
import { analisarHost, BANCOS, buscarBancoPorCodigo, codigosDaMarca, MARCAS } from "./marcas";
import { dvModulo10, dvModulo11 } from "./sinal-boleto";
import { normalizarTelefone } from "./sinal-telefone";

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

function linhaValida(banco: string, livre = "1234567890123456789012345", fatorValor = "99990000012345"): string {
  const semDv = banco + "9" + fatorValor + livre;
  const dv = dvModulo11(semDv);
  const barras = banco + "9" + String(dv) + fatorValor + livre;
  const c1 = barras.slice(0, 4) + barras.slice(19, 24);
  const c2 = barras.slice(24, 34);
  const c3 = barras.slice(34, 44);
  return c1 + dvModulo10(c1) + c2 + dvModulo10(c2) + c3 + dvModulo10(c3) + String(dv) + fatorValor;
}

const por = (evs: Evidencia[], id: Evidencia["sinal"]) => evs.filter((e) => e.sinal === id);

// ---------------------------------------------------------------------------
// 1. Integridade da base real (dados/bancos.json)
// ---------------------------------------------------------------------------

describe("integridade da base de bancos (dados/bancos.json)", () => {
  it("todos os registros têm estrutura válida, telefones únicos, códigos COMPE únicos e fonte de atendimento", () => {
    expect(BANCOS.length).toBeGreaterThanOrEqual(30);
    const ids = new Set<string>();
    const codigos = new Map<string, string>();
    const telefonesPorBanco = new Map<string, string>();

    for (const b of BANCOS) {
      expect(ids.has(b.id), `id duplicado: ${b.id}`).toBe(false);
      ids.add(b.id);
      expect(b.categoria).toBe("banco");
      expect(b.conferido, `${b.id} precisa estar conferido`).toBe(true);
      expect(b.fonte, `${b.id} precisa ter fonte oficial`).toMatch(/^https:\/\//);

      // A fonte deve apontar para uma página específica (atendimento/ajuda/contato), não apenas a raiz do domínio principal
      const urlFonte = new URL(b.fonte!);
      expect(
        urlFonte.pathname !== "/" || urlFonte.hostname.startsWith("central."),
        `${b.id}: fonte deve apontar para página de atendimento (${b.fonte})`,
      ).toBe(true);

      const todosCodigos = codigosDaMarca(b);
      expect(todosCodigos.length, `${b.id} precisa ter código COMPE`).toBeGreaterThan(0);
      for (const c of todosCodigos) {
        expect(c, `código COMPE inválido em ${b.id}: ${c}`).toMatch(/^\d{3}$/);
        expect(codigos.has(c), `código COMPE ${c} duplicado entre ${codigos.get(c)} e ${b.id}`).toBe(false);
        codigos.set(c, b.id);
      }

      expect(b.dominios.length, `${b.id} precisa ter ao menos um domínio`).toBeGreaterThan(0);
      for (const d of b.dominios) {
        expect(d).toBe(d.toLowerCase());
        expect(d).not.toMatch(/^https?:\/\//);
        expect(d).not.toContain("/");
      }

      expect(b.telefones.length, `${b.id} precisa ter telefones oficiais`).toBeGreaterThan(0);
      for (const t of b.telefones) {
        expect(t.numero, `telefone inválido em ${b.id}: ${t.numero}`).toMatch(/^\d{3,11}$/);
        expect(t.descricao.trim().length).toBeGreaterThan(0);
        const norm = normalizarTelefone(t.numero);
        const donoAnterior = telefonesPorBanco.get(norm);
        expect(
          donoAnterior === undefined || donoAnterior === b.id,
          `telefone ${norm} duplicado entre ${donoAnterior} e ${b.id}`,
        ).toBe(true);
        telefonesPorBanco.set(norm, b.id);
      }
    }
  });

  it("plataformas e bancos com links de cobrança abertos a terceiros estão marcados com hospedaTerceiros", () => {
    for (const id of ["asaas", "mercadopago", "picpay", "pagbank", "efi", "stone", "nubank", "inter", "cora"]) {
      const m = BANCOS.find((b) => b.id === id);
      expect(m?.hospedaTerceiros, `${id} precisa ter hospedaTerceiros: true`).toBe(true);
    }
  });

  it("MARCAS integra BANCOS e demais marcas sem duplicar IDs", () => {
    const ids = MARCAS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of BANCOS) {
      expect(MARCAS.some((m) => m.id === b.id && m.conferido)).toBe(true);
    }
    expect(MARCAS.some((m) => m.id === "correios")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 2. Comportamento dos sinais com marcas sintéticas
// ---------------------------------------------------------------------------

const marcasSinteticas: Marca[] = [
  {
    id: "nubank",
    nome: "Nubank",
    nomePopular: "Nubank",
    categoria: "banco",
    dominios: ["nubank.com.br", "nu.com.br"],
    palavrasChave: ["nubank"],
    telefones: [{ numero: "40200185", descricao: "Central fictícia" }],
    codigoBanco: "260",
    conferido: true,
  },
  {
    id: "inter",
    nome: "Banco Inter",
    nomePopular: "Inter",
    categoria: "banco",
    dominios: ["inter.co", "bancointer.com.br"],
    palavrasChave: ["bancointer"],
    telefones: [{ numero: "30034070", descricao: "Central fictícia" }],
    codigoBanco: "077",
    conferido: true,
  },
  {
    id: "bradesco",
    nome: "Bradesco",
    nomePopular: "Bradesco",
    categoria: "banco",
    dominios: ["bradesco.com.br", "banco.bradesco"],
    palavrasChave: ["bradesco"],
    telefones: [{ numero: "40020022", descricao: "Central fictícia" }],
    codigoBanco: "237",
    conferido: true,
  },
  {
    id: "bv",
    nome: "Banco BV",
    nomePopular: "Banco BV",
    categoria: "banco",
    dominios: ["bv.com.br"],
    palavrasChave: ["bancobv", "votorantim", "bv"],
    telefones: [{ numero: "30031616", descricao: "Central fictícia" }],
    codigoBanco: "655",
    codigosBanco: ["413"],
    conferido: true,
  },
  {
    id: "cora",
    nome: "Banco Cora",
    nomePopular: "Cora",
    categoria: "banco",
    dominios: ["cora.com.br"],
    palavrasChave: ["bancocora"],
    telefones: [{ numero: "08005912350", descricao: "SAC fictício" }],
    codigoBanco: "403",
    conferido: true,
  },
  {
    id: "original",
    nome: "Banco Original",
    nomePopular: "Banco Original",
    categoria: "banco",
    dominios: ["original.com.br"],
    palavrasChave: ["bancooriginal"],
    telefones: [{ numero: "08007330733", descricao: "SAC fictício" }],
    codigoBanco: "212",
    conferido: true,
  },
  {
    id: "stone",
    nome: "Stone Pagamentos",
    nomePopular: "Stone",
    categoria: "banco",
    dominios: ["stone.com.br"],
    palavrasChave: ["stonepagamentos"],
    telefones: [{ numero: "30049680", descricao: "Central fictícia" }],
    codigoBanco: "197",
    conferido: true,
    hospedaTerceiros: true,
  },
  {
    id: "asaas",
    nome: "Asaas",
    nomePopular: "Asaas",
    categoria: "banco",
    dominios: ["asaas.com"],
    palavrasChave: ["asaas"],
    telefones: [{ numero: "08000090037", descricao: "Atendimento fictício" }],
    codigoBanco: "461",
    conferido: true,
    hospedaTerceiros: true,
  },
  {
    id: "pagbank",
    nome: "PagBank (PagSeguro)",
    nomePopular: "PagBank",
    categoria: "banco",
    dominios: ["pagbank.com.br", "pagseguro.com.br", "pagseguro.uol.com.br"],
    palavrasChave: ["pagbank", "pagseguro"],
    telefones: [{ numero: "40031775", descricao: "Central fictícia" }],
    codigoBanco: "290",
    conferido: true,
    hospedaTerceiros: true,
  },
  {
    id: "neon",
    nome: "Banco Neon",
    nomePopular: "Neon",
    categoria: "banco",
    dominios: ["neon.com.br"],
    palavrasChave: ["banconeon", "neonpagamentos"],
    telefones: [{ numero: "08005806255", descricao: "SAC fictício" }],
    codigoBanco: "536",
    conferido: true,
  },
  {
    id: "receita",
    nome: "Receita Federal",
    nomePopular: "Receita Federal",
    categoria: "governo",
    dominios: ["receita.fazenda.gov.br", "fazenda.gov.br"],
    palavrasChave: ["receitafederal"],
    telefones: [],
    conferido: true,
  },
  {
    id: "correios",
    nome: "Correios",
    nomePopular: "Correios",
    categoria: "entrega",
    dominios: ["correios.com.br"],
    palavrasChave: ["correios"],
    telefones: [],
    conferido: true,
  },
];

describe("sinais com base bancária e plataformas de pagamento (marcas sintéticas)", () => {
  it("buscarBancoPorCodigo reconhece código principal e códigos adicionais (codigosBanco)", () => {
    expect(buscarBancoPorCodigo("655", marcasSinteticas)?.id).toBe("bv");
    expect(buscarBancoPorCodigo("413", marcasSinteticas)?.id).toBe("bv");
    expect(buscarBancoPorCodigo("77", marcasSinteticas)?.id).toBe("inter");
    expect(buscarBancoPorCodigo("999", marcasSinteticas)).toBeUndefined();
  });

  it("detecta imitações por token de domínio sem falsos positivos em palavras comuns nem em 'banco'", () => {
    // Imitações recuperadas por token exato do domínio
    expect(analisarHost("receita-fazenda-restituicao.test", marcasSinteticas)).toMatchObject({ tipo: "imitacao", marca: { id: "receita" } });
    expect(analisarHost("nu-conta.test", marcasSinteticas)).toMatchObject({ tipo: "imitacao", marca: { id: "nubank" } });
    expect(analisarHost("stone-login.test", marcasSinteticas)).toMatchObject({ tipo: "imitacao", marca: { id: "stone" } });
    expect(analisarHost("inter-seguranca.test", marcasSinteticas)).toMatchObject({ tipo: "imitacao", marca: { id: "inter" } });
    expect(analisarHost("cora-conta.test", marcasSinteticas)).toMatchObject({ tipo: "imitacao", marca: { id: "cora" } });

    // Regressão: "banco" de banco.bradesco e "uol" de pagseguro.uol.com.br NÃO devem virar palavra-chave
    expect(analisarHost("meu-banco-digital.test", marcasSinteticas).tipo).toBe("outro");
    expect(analisarHost("www.uol.com.br", marcasSinteticas).tipo).toBe("outro");
    expect(analisarHost("noticias.uol.com.br", marcasSinteticas).tipo).toBe("outro");

    // Palavras comuns que contêm ou igualam termos genéricos de marcas não geram falso positivo
    expect(analisarHost("internet-segura.test", marcasSinteticas).tipo).toBe("outro");
    expect(analisarHost("decoracao-casa.test", marcasSinteticas).tipo).toBe("outro");
    expect(analisarHost("gemstone.test", marcasSinteticas).tipo).toBe("outro");
    expect(analisarHost("produto-original.test", marcasSinteticas).tipo).toBe("outro");
    expect(analisarHost("neon-luzes.com.br", marcasSinteticas).tipo).toBe("outro");
    expect(analisarHost("banconeon-seguro.test", marcasSinteticas)).toMatchObject({ tipo: "imitacao", marca: { id: "neon" } });
  });

  it("link de plataforma de pagamento (hospedaTerceiros) NUNCA gera confirmação nem libera 🟢", async () => {
    const chamadasRede: string[] = [];
    const fetchSpy = (async (input: string | URL | Request) => {
      chamadasRede.push(String(input instanceof Request ? input.url : input));
      return new Response("{}", { status: 404 });
    }) as typeof fetch;

    const ctx: ContextoSinais = {
      fetch: fetchSpy,
      agora: () => new Date("2026-11-30T12:00:00Z"),
      timeoutMs: 5000,
      dns: DNS_PUBLICO,
    };
    const sinais = criarSinais({ marcas: marcasSinteticas, dns: DNS_PUBLICO, chaveSafeBrowsing: () => undefined });

    // 1. Taxa falsa de entrega alegando Correios com link de cobrança no Asaas -> alerta moderado e impede 🟢
    const eCorreiosAsaas = extracao({
      links: ["https://www.asaas.com/c/abc123"],
      remetente: { descricao: "Correios", marca: "Correios", trocouDeNumero: false },
    });
    const ev1 = await verificarSinais(eCorreiosAsaas, ctx, sinais);
    expect(por(ev1, "dominio_oficial")[0]).toMatchObject({ resultado: "alerta", forca: "moderada", marca: "correios" });
    expect(impedimentosDeSeguro(ev1, eCorreiosAsaas)).toContain("link_nao_confirmado");
    expect(chamadasRede.some((u) => u.includes("rdap"))).toBe(true);

    // 2. Link do Asaas mesmo sem marca alegada (ou alegando Asaas) -> sem_resultado (nunca confirmacao)
    const eAsaas = extracao({
      links: ["https://www.asaas.com/c/abc123"],
      remetente: { descricao: "Asaas", marca: "Asaas", trocouDeNumero: false },
    });
    const ev2 = await verificarSinais(eAsaas, ctx, sinais);
    expect(por(ev2, "dominio_oficial")[0]?.resultado).toBe("sem_resultado");
    expect(impedimentosDeSeguro(ev2, eAsaas)).toContain("link_nao_confirmado");
  });

  it("confirma domínio/telefone de banco, evita RDAP e aceita múltiplos códigos COMPE no boleto", async () => {
    const chamadasRede: string[] = [];
    const fetchSpy = (async (input: string | URL | Request) => {
      chamadasRede.push(String(input instanceof Request ? input.url : input));
      return new Response("{}", { status: 404 });
    }) as typeof fetch;

    const ctx: ContextoSinais = {
      fetch: fetchSpy,
      agora: () => new Date("2026-11-30T12:00:00Z"),
      timeoutMs: 5000,
      dns: DNS_PUBLICO,
    };
    const sinais = criarSinais({ marcas: marcasSinteticas, dns: DNS_PUBLICO, chaveSafeBrowsing: () => undefined });

    // Mensagem legítima do Nubank (só link oficial do Nubank + telefone do Nubank) -> zero RDAP
    const evNubank = await verificarSinais(
      extracao({
        links: ["https://nubank.com.br/ajuda"],
        telefones: [{ numero: "4020-0185", contexto: "ligar_para" }],
        remetente: { descricao: "Nubank", marca: "Nubank", trocouDeNumero: false },
      }),
      ctx,
      sinais,
    );
    expect(por(evNubank, "dominio_oficial")[0]).toMatchObject({ resultado: "confirmacao", marca: "nubank" });
    expect(por(evNubank, "telefone_oficial")[0]).toMatchObject({ resultado: "confirmacao", marca: "nubank" });
    expect(chamadasRede.some((u) => u.includes("rdap"))).toBe(false);

    // Mensagem legítima do Inter com inter.co -> confirmação oficial sem RDAP
    const evInter = await verificarSinais(
      extracao({
        links: ["https://inter.co/"],
        remetente: { descricao: "Inter", marca: "Inter", trocouDeNumero: false },
      }),
      ctx,
      sinais,
    );
    expect(por(evInter, "dominio_oficial")[0]).toMatchObject({ resultado: "confirmacao", marca: "inter" });
    expect(chamadasRede.some((u) => u.includes("rdap"))).toBe(false);

    // Boleto emitido pelo código secundário 413 do Banco BV -> reconhecido sem falso alerta
    const evBoletoBv = await verificarSinais(
      extracao({
        linhasDigitaveis: [linhaValida("413")],
        remetente: { descricao: "Banco BV", marca: "Banco BV", trocouDeNumero: false },
      }),
      ctx,
      sinais,
    );
    expect(por(evBoletoBv, "boleto_banco")[0]).toMatchObject({ resultado: "neutro", marca: "bv" });
    expect(por(evBoletoBv, "boleto_banco")[0]?.descricao).toContain("Banco BV");
  });
});
