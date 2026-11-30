"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SEM_MOVIMENTO = "(prefers-reduced-motion: reduce)";
const ENTRADA = { ease: "power4.out", duration: 0.95 };
const GATILHO = "top 82%";

/**
 * Toda a animação da landing. Só roda se o <html> tiver "has-motion" (posto no layout);
 * sem isso o CSS deixa tudo visível e estático.
 */
export function Movimento() {
  useGSAP(() => {
    if (!document.documentElement.classList.contains("has-motion") || matchMedia(SEM_MOVIMENTO).matches) return;

    // Âncoras descontam a altura do menu fixo.
    const lenis = new Lenis({ lerp: 0.075, anchors: { offset: -90 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tique = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tique);
    gsap.ticker.lagSmoothing(0);

    const $ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => gsap.utils.toArray<T>(sel, raiz);

    // Menu ganha fundo depois de 80 px, some ao descer e volta ao subir.
    const menuY = gsap.quickTo("[data-menu]", "yPercent", { duration: 0.45, ease: "power3.out" });
    ScrollTrigger.create({
      start: 80,
      end: "max",
      toggleClass: { targets: "[data-menu]", className: "menu-solido" },
      onUpdate: (st) => menuY(st.direction === 1 && st.scroll() > 500 ? -100 : 0),
    });

    // Hero: entra tudo de uma vez, em cascata curta (cerca de 1,5 s), e para. Nada fica em loop.
    gsap
      .timeline({ defaults: ENTRADA, delay: 0.1 })
      .fromTo("[data-linhas] .linha", { y: 0, yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.1 })
      .fromTo("[data-hero-item]", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06 }, 0.2)
      .fromTo(".hero-celular .celular", { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, 0.3)
      .fromTo(".hero-foto", { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.12 }, 0.45)
      .fromTo("[data-bolha]", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.1 }, 0.5)
      .fromTo("[data-hero-veredito]", { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 0.7);

    // Hero sai de cena em camadas: texto sobe devagar, veredito sobe mais rápido, celular cresce de leve.
    const saida = { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 };
    gsap.to(".hero-texto", { y: () => innerHeight * -0.18, autoAlpha: 0.25, ease: "none", scrollTrigger: saida });
    gsap.to("[data-hero-veredito]", { yPercent: -45, ease: "none", scrollTrigger: saida });
    gsap.to(".hero-celular .celular", { scale: 1.05, ease: "none", scrollTrigger: saida });
    gsap.to(".hero-foto-a", { yPercent: -25, ease: "none", scrollTrigger: saida });
    gsap.to(".hero-foto-b", { yPercent: -45, ease: "none", scrollTrigger: saida });

    // Faixa da pressa: começa recolhida, com cantos, e abre até a borda da tela.
    gsap.fromTo(
      ".foto-sangra",
      { clipPath: "inset(0% 9% 0% 9% round 24px)" },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: "[data-sangra]", start: "top bottom", end: "top 15%", scrub: 1 } },
    );

    // Revelações soltas e em grupo.
    for (const el of $("[data-revela]")) {
      gsap.fromTo(el, { y: 32, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ...ENTRADA, scrollTrigger: { trigger: el, start: GATILHO, once: true } });
    }
    for (const grupo of $("[data-grupo]")) {
      // Cartões abrem de baixo para cima por máscara.
      gsap.fromTo(
        $("[data-item]", grupo),
        { y: 40, autoAlpha: 0, clipPath: "inset(100% 0% 0% 0% round 1.25rem)" },
        {
          y: 0,
          autoAlpha: 1,
          clipPath: "inset(0% 0% 0% 0% round 1.25rem)",
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.09,
          clearProps: "clipPath",
          scrollTrigger: { trigger: grupo, start: GATILHO, once: true },
        },
      );
    }
    for (const el of $("[data-palavras]")) {
      gsap.fromTo(
        $(".palavra", el),
        { y: 0, yPercent: 110 },
        { yPercent: 0, ...ENTRADA, stagger: 0.05, scrollTrigger: { trigger: el, start: GATILHO, once: true } },
      );
    }

    // Fotos: abrem de baixo para cima e a imagem anda mais devagar que a página.
    for (const foto of $("[data-foto]")) {
      gsap.fromTo(
        foto,
        { clipPath: "inset(100% 0% 0% 0% round 1.25rem)" },
        { clipPath: "inset(0% 0% 0% 0% round 1.25rem)", duration: 1.2, ease: "power4.out", clearProps: "clipPath", scrollTrigger: { trigger: foto, start: GATILHO, once: true } },
      );
    }
    for (const camada of $("[data-foto-camada], [data-fundo-camada]")) {
      gsap.fromTo(
        camada,
        { yPercent: -6 },
        { yPercent: 6, ease: "none", scrollTrigger: { trigger: camada.parentElement, start: "top bottom", end: "bottom top", scrub: 1.2 } },
      );
    }

    // Contadores sobem até o valor final, uma vez.
    for (const el of $("[data-contador]")) {
      const { contador, casas, prefixo, sufixo } = el.dataset;
      const fmt = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: Number(casas), maximumFractionDigits: Number(casas) });
      const n = { v: 0 };
      el.textContent = `${prefixo}${fmt.format(0)}${sufixo}`;
      gsap.to(n, {
        v: Number(contador),
        duration: 1.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
        onUpdate: () => {
          el.textContent = `${prefixo}${fmt.format(n.v)}${sufixo}`;
        },
      });
    }

    // Faixa de frases de urgência anda com a rolagem.
    gsap.fromTo(
      "[data-faixa]",
      { xPercent: 0 },
      { xPercent: -35, ease: "none", scrollTrigger: { trigger: ".pressa", start: "top bottom", end: "bottom top", scrub: 1.2 } },
    );

    // Faixa entorta com a velocidade da rolagem (Lenis), e volta ao parar.
    const entorta = gsap.quickTo("[data-faixa]", "skewX", { duration: 0.5, ease: "power3.out" });
    lenis.on("scroll", ({ velocity }: { velocity: number }) => entorta(gsap.utils.clamp(-10, 10, velocity * -0.35)));

    // Número gigante desliza de leve na horizontal.
    gsap.fromTo(
      ".numeros li:first-child .numero",
      { xPercent: 6 },
      { xPercent: -6, ease: "none", scrollTrigger: { trigger: ".numeros", start: "top bottom", end: "bottom top", scrub: 1.2 } },
    );

    // Chamada final cresce ao entrar.
    gsap.fromTo(
      ".final .largura",
      { scale: 0.9 },
      { scale: 1, ease: "none", scrollTrigger: { trigger: ".final", start: "top bottom", end: "center center", scrub: 1 } },
    );

    // Marca do rodapé sobe letra por letra junto com a rolagem.
    gsap.fromTo(
      "[data-marca-rodape] .letra",
      { y: 0, yPercent: 105 },
      { yPercent: 0, ease: "none", stagger: 0.08, scrollTrigger: { trigger: ".rodape", start: "top bottom", end: "bottom bottom", scrub: 1 } },
    );

    // Tabela: linhas em sequência.
    gsap.fromTo(
      "[data-tabela] tbody tr",
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.7, stagger: 0.1, scrollTrigger: { trigger: "[data-tabela]", start: GATILHO, once: true } },
    );

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      // Como funciona: a tela do celular acompanha o passo em foco.
      const telas = $("[data-tela]");
      const mostrar = (i: number) => telas.forEach((t, j) => t.classList.toggle("ativa", i === j));
      mostrar(0);
      for (const passo of $("[data-passo]")) {
        const i = Number(passo.dataset.passo);
        ScrollTrigger.create({
          trigger: passo,
          start: "top 60%",
          end: "bottom 60%",
          toggleClass: "em-foco",
          onEnter: () => mostrar(i),
          onEnterBack: () => mostrar(i),
        });
      }

      // Capô: cada sinal acende a parte da mensagem que ele confere.
      for (const sinal of $("[data-sinal]")) {
        const alvo = sinal.dataset.sinal ? document.querySelector(`[data-marca="${sinal.dataset.sinal}"]`) : null;
        ScrollTrigger.create({
          trigger: sinal,
          start: "top 65%",
          end: "bottom 35%",
          toggleClass: "em-foco",
          onEnter: () => alvo?.classList.add("acesa"),
          onLeaveBack: () => alvo?.classList.remove("acesa"),
        });
      }
      return () => {
        telas.forEach((t) => t.classList.remove("ativa"));
        document.querySelectorAll(".acesa").forEach((m) => m.classList.remove("acesa"));
      };
    });

    mm.add("(min-width: 1024px) and (pointer: fine)", () => {
      const ouvintes = new AbortController();
      const { signal } = ouvintes;
      // Celular do hero acompanha o mouse de leve.
      const camada = document.querySelector<HTMLElement>("[data-profundidade]");
      const secao = document.querySelector<HTMLElement>("[data-mouse]");
      if (camada && secao) {
        const prof = Number(camada.dataset.profundidade);
        const xTo = gsap.quickTo(camada, "x", { duration: 0.8, ease: "power3.out" });
        const yTo = gsap.quickTo(camada, "y", { duration: 0.8, ease: "power3.out" });
        secao.addEventListener("pointermove", (e) => {
          const r = secao.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * prof);
          yTo((e.clientY - r.top - r.height / 2) * prof);
        }, { signal });
        secao.addEventListener("pointerleave", () => {
          xTo(0);
          yTo(0);
        }, { signal });
      }

      // Cartões de golpe inclinam de leve na direção do mouse (até 4 graus).
      for (const cartao of $(".golpes li")) {
        gsap.set(cartao, { transformPerspective: 900 });
        const rx = gsap.quickTo(cartao, "rotationX", { duration: 0.5, ease: "power3.out" });
        const ry = gsap.quickTo(cartao, "rotationY", { duration: 0.5, ease: "power3.out" });
        const sobe = gsap.quickTo(cartao, "y", { duration: 0.5, ease: "power3.out" });
        cartao.addEventListener("pointermove", (e) => {
          const r = cartao.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 8);
          rx(((e.clientY - r.top) / r.height - 0.5) * -8);
          sobe(-4);
        }, { signal });
        cartao.addEventListener("pointerleave", () => {
          rx(0);
          ry(0);
          sobe(0);
        }, { signal });
      }

      // Botão magnético: só desloca, sem crescer.
      for (const botao of $("[data-magnetico]")) {
        const xTo = gsap.quickTo(botao, "x", { duration: 0.45, ease: "power3.out" });
        const yTo = gsap.quickTo(botao, "y", { duration: 0.45, ease: "power3.out" });
        botao.addEventListener("pointermove", (e) => {
          const r = botao.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.25);
          yTo((e.clientY - r.top - r.height / 2) * 0.25);
        }, { signal });
        botao.addEventListener("pointerleave", () => {
          xTo(0);
          yTo(0);
        }, { signal });
      }
      return () => ouvintes.abort();
    });

    // Fontes mudam a altura das seções; recalcula os gatilhos depois delas.
    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      mm.revert();
      gsap.ticker.remove(tique);
      lenis.destroy();
    };
  });

  return null;
}
