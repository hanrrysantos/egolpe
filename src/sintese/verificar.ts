import { normalizar } from "@/src/extracao/texto";
import { impedimentosDeSeguro, type ResultadoSintese } from "@/src/nucleo/guardas";
import type { Evidencia, Extracao, Motivo } from "@/src/nucleo/tipos";
import type { SinteseModelo } from "./prompt";

export const MAX_MOTIVOS = 4;
/** Citação parcial de um trecho da mensagem: curta demais ("a", "pix") casaria com qualquer coisa. */
const MIN_CITACAO_PARCIAL = 8;
const MIN_PALAVRAS_CITACAO_PARCIAL = 2;
/** Parte mínima da descrição de um sinal que a citação precisa cobrir. */
const COBERTURA_MIN_SINAL = 0.9;
/** Quando a citação tem texto em volta da fonte, a fonte precisa ser a maior parte dela. */
const PROPORCAO_MIN_FONTE = 0.6;

/** Tudo o que pode ser citado como evidência, separado pelo quanto pode ser citado em parte. */
export interface FontesDeEvidencia {
  /** Trechos literais da mensagem (trechos, urgência, valor): aceitam citação parcial. */
  trechos: string[];
  /** Links, chaves Pix, telefones e linhas digitáveis: só citados inteiros. */
  itens: string[];
  /** Descrições de alertas e confirmações dos sinais: só citadas inteiras (ou quase). */
  sinais: string[];
}

function normalizarTodas(lista: string[]): string[] {
  return lista.map(normalizar).filter((f) => f.length > 0);
}

function desfazerEscapes(texto: string): string {
  return texto.replace(/\\u003c/gi, "<").replace(/\\u003e/gi, ">");
}

export function fontesDeEvidencia(extracao: Extracao, evidencias: Evidencia[]): FontesDeEvidencia {
  return {
    trechos: normalizarTodas([...extracao.trechos, ...extracao.urgencia, ...(extracao.valor ? [extracao.valor] : [])]),
    itens: normalizarTodas([
      ...extracao.links,
      ...extracao.chavesPix.map((c) => c.valor),
      ...extracao.telefones.map((t) => t.numero),
      ...extracao.linhasDigitaveis,
    ]),
    // "neutro" e "sem_resultado" não sustentam nada.
    sinais: normalizarTodas(
      evidencias.filter((e) => e.resultado === "alerta" || e.resultado === "confirmacao").map((e) => e.descricao),
    ),
  };
}

/** A citação contém a fonte inteira, com no máximo um pouco de texto em volta. */
function contemFonteInteira(ev: string, f: string): boolean {
  return ev.includes(f) && f.length >= ev.length * PROPORCAO_MIN_FONTE;
}

/**
 * A evidência do motivo está nas fontes?
 * - trecho da mensagem: citação parcial com pelo menos 8 caracteres e 2 palavras, ou o trecho inteiro;
 * - link, Pix, telefone, linha digitável: o item inteiro;
 * - descrição de sinal: a descrição inteira, ou uma citação que cubra pelo menos 90% dela.
 *   Pedaços de descrição mudam o sentido: "o da central oficial do Itaú" sai de
 *   "esse número não é o da central oficial do Itaú".
 */
export function evidenciaSustentada(evidencia: string, fontes: FontesDeEvidencia): boolean {
  const ev = normalizar(desfazerEscapes(evidencia));
  if (ev.length === 0) return false;
  const parcialOk = ev.length >= MIN_CITACAO_PARCIAL && ev.split(" ").length >= MIN_PALAVRAS_CITACAO_PARCIAL;
  return (
    fontes.trechos.some((f) => contemFonteInteira(ev, f) || (parcialOk && f.includes(ev))) ||
    fontes.itens.some((f) => contemFonteInteira(ev, f)) ||
    fontes.sinais.some((f) => contemFonteInteira(ev, f) || (f.includes(ev) && ev.length >= f.length * COBERTURA_MIN_SINAL))
  );
}

/** Recupera a fonte inteira; uma citação parcial nunca é exibida fora do contexto original. */
export function fonteCompleta(evidencia: string, extracao: Extracao, evidencias: Evidencia[]): string | undefined {
  const ev = normalizar(desfazerEscapes(evidencia));
  if (!ev) return undefined;
  const sinais = evidencias.filter((e) => e.resultado === "alerta" || e.resultado === "confirmacao");
  const sinalExato = sinais.find((e) => normalizar(e.descricao) === ev);
  if (sinalExato) return sinalExato.descricao;
  const sinalParcial = sinais.filter((e) => {
    const fonte = normalizar(e.descricao);
    return (contemFonteInteira(ev, fonte) || (fonte.includes(ev) && ev.length >= fonte.length * COBERTURA_MIN_SINAL));
  });
  if (sinalParcial.length === 1) return sinalParcial[0]!.descricao;
  if (sinalParcial.length > 1) return undefined;

  const itens = [
    ...extracao.links,
    ...extracao.chavesPix.map((c) => c.valor),
    ...extracao.telefones.map((t) => t.numero),
    ...extracao.linhasDigitaveis,
  ];
  const item = itens.find((i) => normalizar(i) === ev);
  if (item) return item;
  if (extracao.valor && normalizar(extracao.valor) === ev) return extracao.valor;

  const trechos = [...extracao.trechos, ...extracao.urgencia];
  const parcialOk = ev.length >= MIN_CITACAO_PARCIAL && ev.split(" ").length >= MIN_PALAVRAS_CITACAO_PARCIAL;
  const parciais = trechos.filter((t) => normalizar(t).includes(ev) && (parcialOk || normalizar(t) === ev));
  if (parciais.length === 0) return undefined;
  const maior = [...parciais].sort((a, b) => b.length - a.length)[0]!;
  // Se a mesma frase aparece em contextos diferentes, não escolha um ao acaso.
  return parciais.every((t) => normalizar(maior).includes(normalizar(t))) ? maior : undefined;
}

/** Explicação fixa baseada na fonte conferida, sem texto livre do modelo. */
export function textoSustentado(evidencia: string, extracao: Extracao, evidencias: Evidencia[]): string {
  const evidenciaLegivel = desfazerEscapes(evidencia);
  const ev = normalizar(evidenciaLegivel);
  const sinal = evidencias.find((e) =>
    (e.resultado === "alerta" || e.resultado === "confirmacao") &&
    (contemFonteInteira(ev, normalizar(e.descricao)) ||
      (normalizar(e.descricao).includes(ev) && ev.length >= normalizar(e.descricao).length * COBERTURA_MIN_SINAL)),
  );
  if (sinal) return `${sinal.descricao.charAt(0).toUpperCase()}${sinal.descricao.slice(1).replace(/[.!?]+$/, "")}.`;

  if (extracao.links.some((l) => normalizar(l) === ev)) return "A mensagem traz este link.";
  if (extracao.linhasDigitaveis.some((l) => normalizar(l) === ev)) return "A mensagem traz este boleto.";
  if (extracao.chavesPix.some((c) => normalizar(c.valor) === ev)) {
    return "A mensagem menciona esta chave Pix.";
  }
  const telefone = extracao.telefones.find((t) => normalizar(t.numero) === ev);
  if (telefone) return telefone.contexto === "ligar_para" ? "A mensagem pede contato neste número." : "A mensagem menciona este número.";
  if (extracao.valor && normalizar(extracao.valor) === ev) return "A mensagem menciona este valor.";
  if (extracao.remetente?.trocouDeNumero &&
      /\b(?:troquei|trocou|trocar|troque)\s+(?:de\s+)?numero\b|\bnumero novo\b/.test(ev) &&
      !/\b(?:nao|nunca|nem|jamais)\b.{0,30}(?:troquei|trocou|trocar|troque|numero novo)/.test(ev)) {
    return "A pessoa diz que trocou de número.";
  }
  if (extracao.pedeDinheiro) {
    const pedido = /\b(?:faz|faca|mande|envie|pague|preciso de|consegue fazer)\b[^.!?;\n]{0,45}\bpix\b/g;
    for (const achado of ev.matchAll(pedido)) {
      const antes = ev.slice(Math.max(0, achado.index - 20), achado.index);
      if (!/\b(?:nao|nunca|nem|jamais)\b/.test(antes) && !/\b(?:nao|nunca|nem|jamais)\b/.test(achado[0])) {
        return "A mensagem pede um Pix.";
      }
    }
  }
  const semAspas = evidenciaLegivel.replace(/^[“”«»"']+|[“”«»"']+$/g, "");
  if (semAspas.length > 220) return "A mensagem contém este trecho.";
  return `A mensagem diz: “${semAspas}”.`;
}

/**
 * Verificação em código da saída do modelo (antes de `aplicarGuardas`, que o núcleo roda depois):
 * - descarta motivos cuja evidência não está na extração nem nas descrições de alerta/confirmação;
 * - no máximo 4 motivos;
 * - "seguro" exige ao menos um motivo sustentado e nenhum impedimento (as mesmas regras de `aplicarGuardas`).
 */
export function verificarSintese(saida: SinteseModelo, extracao: Extracao, evidencias: Evidencia[]): ResultadoSintese {
  let motivos: Motivo[] = saida.motivos
    .map((m) => fonteCompleta(m.evidencia.trim(), extracao, evidencias))
    .filter((e): e is string => e !== undefined)
    .map((evidencia) => ({ texto: textoSustentado(evidencia, extracao, evidencias), evidencia }))
    .slice(0, MAX_MOTIVOS);

  let nivel = saida.nivel;
  let tipo = saida.tipo;
  if (nivel === "seguro" && (motivos.length === 0 || impedimentosDeSeguro(evidencias, extracao).length > 0)) {
    nivel = "suspeito";
    // Motivos escritos para justificar "seguro" não servem para "suspeito"; as guardas põem o motivo genérico.
    motivos = [];
    if (tipo === "nenhum") tipo = extracao.tipoProvavel === "nenhum" ? "outro" : extracao.tipoProvavel;
  }
  return { nivel, tipo, motivos };
}
