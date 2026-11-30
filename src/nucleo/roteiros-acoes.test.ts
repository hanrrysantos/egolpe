import { describe, expect, it, vi } from "vitest";
import { fluxoAcoesDisponivel, passosAposAcao, ROTEIROS_ACOES, type AcaoRealizada } from "./roteiros-acoes";

describe("roteiros por ação realizada", () => {
  const acoes: AcaoRealizada[] = ["pix", "boleto", "outro_pagamento", "so_cliquei", "informei_dados"];

  it("tem passos para todos os caminhos e mantém a revisão pendente", () => {
    expect(Object.keys(ROTEIROS_ACOES).sort()).toEqual([...acoes].sort());
    for (const acao of acoes) {
      expect(passosAposAcao(acao).length).toBeGreaterThan(0);
      expect(ROTEIROS_ACOES[acao].revisado).toBe(false);
    }
  });

  it("orienta MED somente quando a pessoa confirma pagamento por Pix", () => {
    expect(passosAposAcao("pix").join(" ")).toContain("MED");
    for (const acao of acoes.filter((a) => a !== "pix")) {
      expect(passosAposAcao(acao).join(" ")).not.toContain("MED");
    }
  });

  it("boleto pago pede contato com banco e empresa, sem prometer devolução", () => {
    const passos = passosAposAcao("boleto").join(" ");
    expect(passos).toContain("banco");
    expect(passos).toContain("empresa");
    expect(passos).toContain("Pergunte");
  });

  it("dados informados cobre senha, cartão, código e documento", () => {
    const passos = passosAposAcao("informei_dados").join(" ");
    for (const dado of ["senha", "cartão", "código", "CPF", "documento"]) expect(passos).toContain(dado);
  });

  it("mantém os passos específicos de falso parente e falsa central", () => {
    expect(passosAposAcao("pix", "falso_parente").join(" ")).toContain("Avise seu parente");
    expect(passosAposAcao("so_cliquei", "falso_parente").join(" ")).not.toContain("Avise seu parente");
    expect(passosAposAcao("boleto", "falsa_central").join(" ")).toContain("desligue");
  });

  it("bloqueia os roteiros novos em produção enquanto a equipe não os revisar", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    try {
      expect(fluxoAcoesDisponivel()).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
