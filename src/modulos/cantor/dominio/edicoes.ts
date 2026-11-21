/**
 * EDIÇÕES DE CIFRA (overlay)
 * O ADM pode corrigir uma linha; a correção fica guardada por hino e linha.
 * Na exibição, a linha editada substitui a original. Funções puras.
 */
import type { Hino } from './tipos';

/** Edições por hino: número do hino → { "parte-linha": texto corrigido }. */
export type EdicoesDoCantor = Record<number, Record<string, string>>;

/** A linha a mostrar: a editada, se houver; senão a original do hino. */
export function linhaParaMostrar(hino: Hino, parte: number, linha: number, edicoes: EdicoesDoCantor): string {
  const doHino = edicoes[hino.n];
  const chave = `${parte}-${linha}`;
  return doHino && chave in doHino ? doHino[chave] : hino.partes[parte].linhas[linha];
}

/** O hino tem alguma edição? */
export function hinoFoiEditado(numeroDoHino: number, edicoes: EdicoesDoCantor): boolean {
  return !!edicoes[numeroDoHino] && Object.keys(edicoes[numeroDoHino]).length > 0;
}
