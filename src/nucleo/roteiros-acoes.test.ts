import { describe, expect, it, vi } from "vitest";
import complementos from "@/dados/roteiros-complementos.json";
import { fluxoAcoesDisponivel, passosAposAcao, ROTEIROS_ACOES, type AcaoRealizada } from "./roteiros-acoes";

describe("roteiros por ação realizada", () => {
  const acoes: AcaoRealizada[] = ["pix", "boleto", "outro_pagamento", "so_cliquei", "informei_dados"];

  it("tem passos para todos os caminhos, todos revisados pela equipe", () => {
    expect(Object.keys(ROTEIROS_ACOES).sort()).toEqual([...acoes].sort());
    for (const acao of acoes) {
      expect(passosAposAcao(acao).length).toBeGreaterThan(0);
      expect(ROTEIROS_ACOES[acao].revisado).toBe(true);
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

  it("libera os roteiros novos em produção quando todos estão revisados", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    try {
      expect(fluxoAcoesDisponivel()).toBe(true);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("bloqueia os roteiros novos em produção se algum voltar a ficar sem revisão", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const original = ROTEIROS_ACOES.boleto.revisado;
    ROTEIROS_ACOES.boleto.revisado = false;
    try {
      expect(fluxoAcoesDisponivel()).toBe(false);
    } finally {
      ROTEIROS_ACOES.boleto.revisado = original;
      vi.unstubAllEnvs();
    }
  });

  it("bloqueia os roteiros novos em produção se os passos complementares ficarem sem revisão", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const original = complementos.revisado;
    complementos.revisado = false;
    try {
      expect(fluxoAcoesDisponivel()).toBe(false);
    } finally {
      complementos.revisado = original;
      vi.unstubAllEnvs();
    }
  });
});
