import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Anton } from "next/font/google";
import "./globals.css";

// Anton nos títulos (escolha de Luiz num mostruário); o texto usa General Sans, da Fontshare.
const titulo = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--fonte-titulo",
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
    <html lang="pt-BR" className={titulo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ligarMovimento }} />
        {/* shortcut: General Sans vem do CDN da Fontshare; hospedar o woff2 em public/ se a equipe quiser zero dependência externa. */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f%5B%5D=general-sans@400,500,600&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
