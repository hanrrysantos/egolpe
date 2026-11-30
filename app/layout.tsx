import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";

// Serifada editorial nos títulos (no estilo da Nisa, da Awwwards) e Inter no texto; escolha de Luiz.
const titulo = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--fonte-titulo",
});

const texto = Inter({
  subsets: ["latin"],
  variable: "--fonte-texto",
});

export const metadata: Metadata = {
  title: "É golpe? · Antes do Pix, a pergunta certa",
  description:
    "Encaminhe a mensagem suspeita para o É golpe? no Telegram e receba, em segundos, um veredito claro: seguro, suspeito ou golpe.",
};

// Marca a página como animada antes da primeira pintura; sem JS ou com movimento reduzido, tudo fica visível.
const ligarMovimento = `if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('has-motion')`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ligarMovimento }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
