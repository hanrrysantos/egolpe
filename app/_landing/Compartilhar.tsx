"use client";

import { useState } from "react";

const LINK = "https://t.me/EGolpeBot";
const TEXTO = "Recebeu uma mensagem estranha? Antes de pagar, mande para o É golpe? e veja se é golpe.";

export function Compartilhar() {
  const [copiado, setCopiado] = useState(false);

  async function compartilhar() {
    if (navigator.share) {
      // Cancelar o compartilhamento também cai aqui; não é erro.
      await navigator.share({ title: "É golpe?", text: TEXTO, url: LINK }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(`${TEXTO} ${LINK}`);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }

  return (
    <button type="button" className="botao botao-claro" onClick={compartilhar}>
      {copiado ? "Link copiado" : "Compartilhar com a família"}
      <span className="sr-only" aria-live="polite">
        {copiado ? "Link do bot copiado para a área de transferência" : ""}
      </span>
    </button>
  );
}
