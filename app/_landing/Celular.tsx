import type { ReactNode } from "react";

/** Moldura genérica de celular, desenhada em CSS. */
export function Celular({ children, titulo = "É golpe?" }: { children: ReactNode; titulo?: string }) {
  return (
    <div className="celular" aria-hidden="true">
      <div className="celular-tela">
        <div className="celular-topo">
          <span className="celular-avatar">?</span>
          <span>
            <strong>{titulo}</strong>
            <small>bot</small>
          </span>
        </div>
        <div className="celular-conversa">{children}</div>
      </div>
    </div>
  );
}

export function Veredito({ nivel = "golpe", children }: { nivel?: "golpe" | "suspeito" | "seguro"; children: ReactNode }) {
  return <div className={`veredito veredito-${nivel}`}>{children}</div>;
}
