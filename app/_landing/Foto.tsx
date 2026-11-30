import Image from "next/image";

/**
 * Foto no padrão da landing: preto e branco com tom quente, cantos do cartão,
 * só dois formatos. A camada interna é maior que a moldura para o parallax.
 * `legenda` vira uma etiqueta em mono sobre a foto; `revela` liga a entrada por cortina.
 */
export function Foto({
  src,
  alt,
  formato,
  className = "",
  legenda,
  revela = true,
  sizes,
}: {
  src: string;
  alt: string;
  formato: "16x9" | "4x5";
  className?: string;
  legenda?: string;
  revela?: boolean;
  sizes?: string;
}) {
  return (
    <figure className={`foto foto-${formato} ${className}`} data-foto={revela || undefined}>
      <div className="foto-camada" data-foto-camada>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes ?? (formato === "16x9" ? "(min-width: 1440px) 1376px, 100vw" : "(min-width: 1024px) 28rem, 90vw")}
        />
      </div>
      {legenda && <figcaption className="foto-legenda">{legenda}</figcaption>}
    </figure>
  );
}
