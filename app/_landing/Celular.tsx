import type { ReactNode } from "react";

/**
 * Celular desenhado em CSS, o mais próximo de um aparelho real: moldura metálica,
 * botões laterais, ilha da câmera, barra de status e uma conversa no estilo de mensageiro
 * (sem marca de nenhum app). É decorativo: o conteúdo real está no texto da página.
 */
export function Celular({ children }: { children: ReactNode }) {
  return (
    <div className="celular" aria-hidden="true">
      <span className="celular-botao celular-botao-1" />
      <span className="celular-botao celular-botao-2" />
      <span className="celular-botao celular-botao-3" />
      <span className="celular-botao celular-botao-4" />
      <div className="celular-tela">
        <div className="celular-status">
          <span>9:41</span>
          <span className="celular-ilha" />
          <span className="celular-icones">
            <svg viewBox="0 0 18 12">
              <rect x="0" y="8" width="3" height="4" rx="1" />
              <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
              <rect x="10" y="3" width="3" height="9" rx="1" />
              <rect x="15" y="0" width="3" height="12" rx="1" />
            </svg>
            <svg viewBox="0 0 16 12">
              <path d="M8 2.2c2.4 0 4.6.9 6.2 2.5l1.3-1.3C13.5 1.4 10.9.3 8 .3S2.5 1.4.5 3.4l1.3 1.3C3.4 3.1 5.6 2.2 8 2.2Zm0 3.7c1.4 0 2.7.5 3.6 1.4l1.4-1.3C11.6 4.6 9.9 4 8 4s-3.6.6-5 2l1.4 1.3c.9-.9 2.2-1.4 3.6-1.4Zm0 3.6c-.6 0-1.1.2-1.5.6L8 11.7l1.5-1.6c-.4-.4-.9-.6-1.5-.6Z" />
            </svg>
            <span className="celular-bateria">
              <span />
            </span>
          </span>
        </div>
        <div className="celular-topo">
          <svg className="celular-voltar" viewBox="0 0 10 16">
            <path d="M8.5 1.5 2 8l6.5 6.5" />
          </svg>
          <span className="celular-avatar">?</span>
          <span className="celular-nome">
            <strong>É golpe?</strong>
            <small>bot</small>
          </span>
        </div>
        <div className="celular-conversa">{children}</div>
        <div className="celular-campo">
          <svg viewBox="0 0 24 24">
            <path d="M16.5 6.5 8.4 14.6a2 2 0 1 0 2.8 2.8l8.5-8.5a4 4 0 0 0-5.7-5.7L5.4 11.8a6 6 0 0 0 8.5 8.5l6.6-6.6" />
          </svg>
          <span className="celular-entrada">Mensagem</span>
          <svg viewBox="0 0 24 24">
            <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm6-3a6 6 0 0 1-12 0M12 18v3" />
          </svg>
        </div>
        <span className="celular-home" />
      </div>
    </div>
  );
}

/** Balão de mensagem: "eu" (enviada, à direita) ou "bot" (recebida, à esquerda). */
export function Balao({ de, hora, children, encaminhada }: { de: "eu" | "bot"; hora: string; children: ReactNode; encaminhada?: string }) {
  return (
    <div className={`balao balao-${de}`} data-bolha>
      {encaminhada && <span className="balao-encaminhada">Encaminhada de {encaminhada}</span>}
      {children}
      <span className="balao-hora">
        {hora}
        {de === "eu" && (
          <svg viewBox="0 0 18 10">
            <path d="m1 5.5 3 3L11 1.5M7 8.5l1 0L15 1.5" />
          </svg>
        )}
      </span>
    </div>
  );
}

/** Veredito dentro do balão do bot. */
export function Veredito({ nivel, titulo, motivos, acao }: { nivel: "golpe" | "suspeito" | "seguro"; titulo: string; motivos: string[]; acao: string }) {
  return (
    <>
      <p className={`v-nivel v-${nivel}`}>
        <span className="ponto" /> {titulo}
      </p>
      <ul className="v-motivos">
        {motivos.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      <p className="v-acao">
        <strong>O que fazer:</strong> {acao}
      </p>
    </>
  );
}
