import roteirosJson from "@/dados/roteiros-acoes.json";
import complementosJson from "@/dados/roteiros-complementos.json";
import { ORIENTACAO_BASICA } from "./roteiros";
import type { TipoGolpe } from "./tipos";

/** Ação informada pela própria pessoa; nunca inferida a partir da mensagem analisada. */
export type AcaoRealizada = "pix" | "boleto" | "outro_pagamento" | "so_cliquei" | "informei_dados";

interface RoteiroAcao {
  revisado: boolean;
  passos: string[];
}

export const ROTEIROS_ACOES: Record<AcaoRealizada, RoteiroAcao> = roteirosJson;

/** A publicação em produção exige revisão humana de todos os novos roteiros. */
export function fluxoAcoesDisponivel(): boolean {
  return process.env.VERCEL_ENV !== "production" ||
    (complementosJson.revisado && Object.values(ROTEIROS_ACOES).every((roteiro) => roteiro.revisado));
}

export function passosAposAcao(acao: AcaoRealizada, tipo: TipoGolpe = "outro"): string[] {
  const base = ROTEIROS_ACOES[acao]?.passos ?? ORIENTACAO_BASICA;
  if (tipo === "falso_parente" && ["pix", "boleto", "outro_pagamento"].includes(acao)) {
    return [...base, ...complementosJson.porTipo.falso_parente.aposPagamento];
  }
  if (tipo === "falsa_central") return [...base, ...complementosJson.porTipo.falsa_central.qualquerAcao];
  return base;
}
