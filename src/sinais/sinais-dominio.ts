import { isIP } from "node:net";
import { getDomain } from "tldts";
import type { Evidencia, Marca, Sinal } from "@/src/nucleo/tipos";
import { ehEncurtador, urlsParaVerificar, type ResolvedorLinks } from "./links";
import { analisarHost, dominioConferido, encontrarMarcaAlegada } from "./marcas";

function ipv4PrivadoOuLocal(a: number, b: number): boolean {
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) || // CGNAT (RFC 6598)
    (a === 169 && b === 254) || // link-local
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

/** true para IPs privados ou de rede local (RFC 1918, loopback, link-local, CGNAT, 0.0.0.0/8 e IPv6 mapeado). */
function ipPrivadoOuLocal(ip: string): boolean {
  const tipo = isIP(ip);
  if (tipo === 4) {
    const [a, b] = ip.split(".").map(Number) as [number, number];
    return ipv4PrivadoOuLocal(a, b);
  }
  if (tipo === 6) {
    const lower = ip.toLowerCase();
    if (lower === "::" || lower === "::1" || /^f[cd][0-9a-f]{2}:/.test(lower) || /^fe[89ab][0-9a-f]:/.test(lower)) {
      return true;
    }
    // IPv4 mapeado em IPv6, forma decimal (::ffff:192.168.0.1)
    const v4Dec = /^::ffff:(\d+)\.(\d+)\.\d+\.\d+$/.exec(lower);
    if (v4Dec) return ipv4PrivadoOuLocal(Number(v4Dec[1]), Number(v4Dec[2]));
    // IPv4 mapeado em IPv6, forma normalizada pelo URL parser (::ffff:c0a8:1)
    const v4Hex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(lower);
    if (v4Hex) {
      const hi = parseInt(v4Hex[1]!, 16);
      return ipv4PrivadoOuLocal(hi >> 8, hi & 0xff);
    }
  }
  return false;
}

export function nomeExibido(host: string): string {
  return host.replace(/^www\./, "");
}

function dominioDe(host: string): string {
  return getDomain(host) ?? host;
}

/** Sinal `link_encurtado`: para onde o link realmente leva. */
export function criarSinalLinkEncurtado(resolverLinks: ResolvedorLinks): Sinal {
  return {
    id: "link_encurtado",
    async verificar(extracao, ctx) {
      try {
        const links = await resolverLinks(extracao, ctx);
        const out: Evidencia[] = [];
        for (const l of links) {
          const origem = nomeExibido(l.original.hostname);
          if (l.final) {
            const destino = nomeExibido(l.final.hostname);
            const mudouSite = dominioDe(l.original.hostname) !== dominioDe(l.final.hostname);
            if (l.encurtador || mudouSite) {
              out.push({
                sinal: "link_encurtado",
                resultado: "alerta",
                forca: "moderada",
                alvo: l.original.href,
                descricao: l.encurtador
                  ? `o link curto leva, na verdade, para ${destino}`
                  : `o link ${origem} leva, na verdade, para ${destino}`,
                detalhes: { destino, saltos: l.resolucao.cadeia.length - 1 },
              });
            }
          } else if (l.encurtador) {
            out.push({
              sinal: "link_encurtado",
              resultado: "sem_resultado",
              alvo: l.original.href,
              descricao: "o link é encurtado e não foi possível ver para onde ele leva",
              detalhes: { situacao: l.resolucao.status },
            });
          }
        }
        return out;
      } catch {
        return [];
      }
    },
  };
}

function marcaAlegada(extracao: { remetente?: { marca?: string } }, marcas: Marca[]): Marca | undefined {
  return encontrarMarcaAlegada(extracao.remetente?.marca, marcas);
}

const MARCAS_MASCULINAS = new Set([
  "bb", "basa", "bnb", "banestes", "santander", "banrisul", "brb", "inter", "agibank", "btg",
  "original", "bradesco", "nubank", "pagbank", "bmg", "mercadopago", "c6", "itau", "efi", "picpay",
  "safra", "asaas", "neon", "bancopan", "bv", "daycoval", "sicredi", "sicoob",
  "govbr", "inss", "bcb", "detran", "tse", "mercadolivre", "aliexpress", "carrefour", "kabum",
]);

const MARCAS_PLURAL_MASCULINO = new Set(["correios"]);

/** Preposição + artigo adequado para a marca ("da Caixa", "do gov.br", "dos Correios"). */
export function deMarca(m: Pick<Marca, "id" | "nomePopular">): string {
  if (MARCAS_PLURAL_MASCULINO.has(m.id)) return `dos ${m.nomePopular}`;
  if (MARCAS_MASCULINAS.has(m.id)) return `do ${m.nomePopular}`;
  return `da ${m.nomePopular}`;
}

function marcasCompativeis(alegada: Marca, encontrada: Marca): boolean {
  if (alegada.id === encontrada.id) return true;
  // Órgãos públicos e o portal gov.br apontam legitimamente uns para os outros (ex.: gov.br <-> inss.gov.br).
  if (alegada.categoria === "governo" && encontrada.categoria === "governo") return true;
  // Lojas enviam links de rastreamento das transportadoras (ex.: Shopee -> Correios) e vice-versa.
  if (
    (alegada.categoria === "loja" && encontrada.categoria === "entrega") ||
    (alegada.categoria === "entrega" && encontrada.categoria === "loja")
  ) {
    return true;
  }
  // Remessa Conforme / importação: entregas (ex.: Correios) podem apontar para órgãos do governo (Receita / gov.br).
  if (alegada.categoria === "entrega" && encontrada.categoria === "governo") return true;
  // Ecossistema Mercado Livre / Mercado Pago compartilha links entre si.
  if (
    (alegada.id === "mercadolivre" && encontrada.id === "mercadopago") ||
    (alegada.id === "mercadopago" && encontrada.id === "mercadolivre")
  ) {
    return true;
  }
  return false;
}

/** Sinal `dominio_oficial`: o link é do site oficial da marca? */
export function criarSinalDominioOficial(marcas: Marca[], resolverLinks: ResolvedorLinks): Sinal {
  return {
    id: "dominio_oficial",
    async verificar(extracao, ctx) {
      try {
        const links = await resolverLinks(extracao, ctx);
        const alegada = marcaAlegada(extracao, marcas);
        const out: Evidencia[] = [];
        const vistos = new Set<string>();
        for (const u of urlsParaVerificar(links)) {
          const host = u.hostname.toLowerCase();
          const hostLimpo = host.replace(/^\[|\]$/g, "");
          const dominio = nomeExibido(dominioDe(host));

          // Truque clássico de phishing: https://site-oficial.com@golpe.test/
          if (u.username || u.password) {
            out.push({
              sinal: "dominio_oficial",
              resultado: "alerta",
              forca: "forte",
              alvo: u.href,
              descricao: `o link usa um truque no endereço (com @) para parecer outro site, mas leva para ${dominio}`,
              detalhes: { credenciaisNaUrl: true, destinoReal: dominio },
            });
            continue;
          }

          // Links com IP literal: IP privado/local (ex.: roteador 192.168.0.1) é moderado; demais IPs são alerta forte.
          if (isIP(hostLimpo)) {
            if (vistos.has(hostLimpo)) continue;
            vistos.add(hostLimpo);
            const privado = ipPrivadoOuLocal(hostLimpo);
            out.push({
              sinal: "dominio_oficial",
              resultado: "alerta",
              forca: privado ? "moderada" : "forte",
              alvo: hostLimpo,
              descricao: privado
                ? "o link usa um endereço de rede local (IP) em vez de um nome de site"
                : "o link usa números (endereço IP) em vez de um nome de site, algo muito comum em golpes",
              detalhes: { ipLiteral: true, ipPrivado: privado },
            });
            continue;
          }

          if (ehEncurtador(host) || vistos.has(host)) continue;
          vistos.add(host);
          const a = analisarHost(host, marcas, alegada);
          if (a.tipo === "oficial") {
            if (alegada && !marcasCompativeis(alegada, a.marca)) {
              out.push({
                sinal: "dominio_oficial",
                resultado: "alerta",
                forca: "moderada",
                alvo: dominio,
                marca: alegada.id,
                descricao: `a mensagem diz ser ${deMarca(alegada)}, mas o link leva para o site ${deMarca(a.marca)} (${dominio})`,
              });
            } else if (dominioConferido(host, a.marca)) {
              out.push({
                sinal: "dominio_oficial",
                resultado: "confirmacao",
                forca: "forte",
                alvo: dominio,
                marca: a.marca.id,
                descricao: `o link é do site oficial ${deMarca(a.marca)}`,
              });
            } else {
              out.push({
                sinal: "dominio_oficial",
                resultado: "sem_resultado",
                alvo: dominio,
                marca: a.marca.id,
                descricao: `o link parece ser do site ${deMarca(a.marca)}, mas esse endereço ainda não foi conferido`,
              });
            }
          } else if (a.tipo === "outro" && alegada) {
            out.push({
              sinal: "dominio_oficial",
              resultado: "alerta",
              forca: "moderada",
              alvo: dominio,
              marca: alegada.id,
              descricao: `a mensagem diz ser ${deMarca(alegada)}, mas o link leva para ${dominio}, que não é um site oficial`,
            });
          } else if (a.tipo === "plataforma") {
            const mesmoGrupo =
              alegada?.id === a.marca.id ||
              (alegada?.id === "mercadolivre" && a.marca.id === "mercadopago");
            if (alegada && !mesmoGrupo) {
              out.push({
                sinal: "dominio_oficial",
                resultado: "alerta",
                forca: "moderada",
                alvo: dominio,
                marca: alegada.id,
                descricao: `a mensagem diz ser da ${alegada.nomePopular}, mas o link leva para ${dominio}, uma plataforma onde qualquer pessoa pode criar cobranças`,
              });
            } else {
              out.push({
                sinal: "dominio_oficial",
                resultado: "sem_resultado",
                alvo: dominio,
                marca: a.marca.id,
                descricao: `o link é da plataforma ${a.marca.nomePopular}, onde qualquer pessoa pode criar cobranças — isso não confirma que o pagamento é seguro`,
              });
            }
          }
        }
        return out;
      } catch {
        return [];
      }
    },
  };
}

/** Sinal `semelhanca_dominio`: o endereço imita o de uma marca conhecida? */
export function criarSinalSemelhanca(marcas: Marca[], resolverLinks: ResolvedorLinks): Sinal {
  return {
    id: "semelhanca_dominio",
    async verificar(extracao, ctx) {
      try {
        const links = await resolverLinks(extracao, ctx);
        const alegada = marcaAlegada(extracao, marcas);
        const out: Evidencia[] = [];
        const vistos = new Set<string>();
        for (const u of urlsParaVerificar(links)) {
          const host = u.hostname.toLowerCase();
          if (ehEncurtador(host) || vistos.has(host)) continue;
          vistos.add(host);
          const a = analisarHost(host, marcas, alegada);
          if (a.tipo !== "imitacao") continue;
          const dominio = nomeExibido(dominioDe(host));
          out.push({
            sinal: "semelhanca_dominio",
            resultado: "alerta",
            forca: "forte",
            alvo: dominio,
            marca: a.marca.id,
            descricao: `o endereço ${dominio} parece o site ${deMarca(a.marca)}, mas não é`,
            detalhes: { motivo: a.motivo },
          });
        }
        return out;
      } catch {
        return [];
      }
    },
  };
}
