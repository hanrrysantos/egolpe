/**
 * Baixa o feed comunitário do OpenPhish e grava dados/openphish.json (array de URLs).
 * Uso: npm run atualizar-openphish (ou npx tsx scripts/atualizar-openphish.ts)
 * Confira os termos de uso do OpenPhish antes de publicar o resultado.
 */
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const FEED = "https://openphish.com/feed.txt";
const DESTINO = fileURLToPath(new URL("../dados/openphish.json", import.meta.url));
const MAX_BYTES = 5 * 1024 * 1024;

const res = await fetch(FEED, { signal: AbortSignal.timeout(30_000) });
if (!res.ok) throw new Error(`OpenPhish respondeu ${res.status}`);

const tipo = (res.headers.get("content-type") ?? "").toLowerCase();
if (tipo.includes("text/html")) {
  await res.body?.cancel().catch(() => {});
  throw new Error(`OpenPhish devolveu HTML inesperado (${tipo})`);
}

const tamanhoCabecalho = Number(res.headers.get("content-length") ?? 0);
if (tamanhoCabecalho > MAX_BYTES) {
  await res.body?.cancel().catch(() => {});
  throw new Error(`Resposta do OpenPhish excede o limite de ${MAX_BYTES} bytes`);
}

let corpo = "";
if (res.body) {
  const leitor = res.body.getReader();
  const decodificador = new TextDecoder();
  let lidos = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    lidos += value.byteLength;
    if (lidos > MAX_BYTES) {
      await leitor.cancel().catch(() => {});
      throw new Error(`Resposta do OpenPhish excede o limite de ${MAX_BYTES} bytes`);
    }
    corpo += decodificador.decode(value, { stream: true });
  }
  corpo += decodificador.decode();
} else {
  corpo = await res.text();
  if (Buffer.byteLength(corpo, "utf8") > MAX_BYTES) {
    throw new Error(`Resposta do OpenPhish excede o limite de ${MAX_BYTES} bytes`);
  }
}

if (/^\s*<!doctype\s+html|^\s*<html\b/i.test(corpo)) {
  throw new Error("OpenPhish devolveu uma página HTML em vez do feed em texto");
}

const urls = [
  ...new Set(
    corpo
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => /^https?:\/\//i.test(l)),
  ),
];

if (urls.length === 0) {
  throw new Error("OpenPhish não devolveu nenhuma URL válida; dados/openphish.json não foi alterado");
}

await writeFile(DESTINO, JSON.stringify(urls) + "\n", "utf8");
console.log(`${urls.length} URLs gravadas em dados/openphish.json`);
