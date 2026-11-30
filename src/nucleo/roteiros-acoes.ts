import roteirosJson from "@/dados/roteiros-acoes.json";
import { ORIENTACAO_BASICA } from "./roteiros";

/** Ação informada pela própria pessoa; nunca inferida a partir da mensagem analisada. */
export type AcaoRealizada = "pix" | "boleto" | "outro_pagamento" | "so_cliquei" | "informei_dados";

interface RoteiroAcao {
  revisado: boolean;
  passos: string[];
}

export const ROTEIROS_ACOES: Record<AcaoRealizada, RoteiroAcao> = roteirosJson;

export function passosAposAcao(acao: AcaoRealizada): string[] {
  return ROTEIROS_ACOES[acao]?.passos ?? ORIENTACAO_BASICA;
}
