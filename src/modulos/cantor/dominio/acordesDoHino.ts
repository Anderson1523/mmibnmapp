/**
 * Lista dos acordes usados num hino, já transpostos e na ordem em que
 * aparecem (para o painel "Acordes desta música"). Mesma lista que o app
 * antigo montava lendo os acordes da cifra — mas a partir dos DADOS
 * (alinharLinha), não do DOM.
 */
import { alinharLinha } from './linha';
import { linhaParaMostrar, type EdicoesDoCantor } from './edicoes';
import type { Hino } from './tipos';

export function acordesDoHino(hino: Hino, passos: number, bemois: boolean, edicoes: EdicoesDoCantor): string[] {
  const vistos = new Set<string>();
  for (let pi = 0; pi < hino.partes.length; pi++) {
    const linhas = hino.partes[pi].linhas;
    for (let li = 0; li < linhas.length; li++) {
      for (const palavra of alinharLinha(linhaParaMostrar(hino, pi, li, edicoes), passos, bemois)) {
        for (const pedaco of palavra) {
          if (pedaco.acorde && /^[A-G]/.test(pedaco.acorde)) vistos.add(pedaco.acorde);
        }
      }
    }
  }
  return [...vistos].slice(0, 30);
}
