/**
 * VARIAÇÕES NO PIANO (posição fundamental, inversões e baixo).
 * Portado 1:1 do app antigo.
 */
import type { Acorde, NotaParaTocar, VariacaoDePiano } from './tipos';

export function variacoesPiano(A: Acorde): VariacaoDePiano[] {
  const notas = A.intervalos.map((i) => A.r + i);
  const vs: VariacaoDePiano[] = [{ nome: 'Posição fundamental', notas }];

  const n0 = [...new Set(A.intervalos.map((i) => i % 12))].sort((a, b) => a - b).map((i) => A.r + i);
  for (let k = 1; k < Math.min(n0.length, 4); k++) {
    const v = n0.slice(k).concat(n0.slice(0, k).map((x) => x + 12));
    vs.push({ nome: `${k}ª inversão`, notas: v });
  }
  if (A.baixo != null) {
    const bx = A.baixo < A.r ? A.baixo : A.baixo - 12;
    vs.unshift({ nome: `Com o baixo ${A.baixoNome} na mão esquerda`, notas, baixo: bx });
  }
  return vs;
}

/** MIDI de cada nota da variação (para o áudio). */
export function notasPiano(v: VariacaoDePiano): NotaParaTocar[] {
  const out: NotaParaTocar[] = [];
  if (v.baixo != null) out.push({ midi: 60 + v.baixo - 12, atraso: 0, volume: 0.5 });
  v.notas.forEach((n) => out.push({ midi: 60 + n, atraso: v.baixo != null ? 0.07 : 0, volume: 0.38 }));
  return out;
}
