import { describe, expect, it } from "vitest";
import { passosAposAcao, ROTEIROS_ACOES, type AcaoRealizada } from "./roteiros-acoes";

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
});
