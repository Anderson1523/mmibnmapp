/**
 * TOM (tonalidade) — rótulo do tom e sua transposição.
 * Porte fiel de normTom/transpTom do app antigo (extras.js), com as mesmas
 * tabelas PC e NOMES_TOM. Usado só para o rótulo "Tom X" do cabeçalho.
 */

/** Classe de altura (pitch class) de cada nome de nota. */
export const CLASSE_DA_NOTA: Record<string, number> = {
  C: 0, 'B#': 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, 'E#': 5,
  F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11,
};

/** Nome de cada classe de altura para o rótulo do tom (como o app antigo). */
export const NOMES_DO_TOM = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

/** Normaliza um tom digitado ("g", "Bbm", "F# menor") para a forma canônica. */
export function normalizarTom(valor: string): string {
  const m = String(valor || '').trim().match(/^([A-Ga-g])([#b]?)\s*(m|min|menor)?$/);
  if (!m) return '';
  const raiz = m[1].toUpperCase() + m[2];
  if (CLASSE_DA_NOTA[raiz] === undefined) return '';
  return raiz + (m[3] ? 'm' : '');
}

/** Transpõe o rótulo do tom em `d` meios-tons (ex.: transporTom('D', 2) = 'E'). */
export function transporTom(tom: string, d: number): string {
  const n = normalizarTom(tom);
  if (!n) return '';
  const menor = /m$/.test(n);
  const raiz = n.replace(/m$/, '');
  return NOMES_DO_TOM[((CLASSE_DA_NOTA[raiz] + d) % 12 + 12) % 12] + (menor ? 'm' : '');
}
