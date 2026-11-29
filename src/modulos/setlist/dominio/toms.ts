/**
 * Rótulo do tom para exibição na lista do setlist.
 * Para hinos (que têm tom escrito), mostra a letra do tom já transposto;
 * para músicas, mostra o deslocamento em semitons (+2, -1…). Igual ao app.
 */
const SUSTENIDOS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BEMOIS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const INDICE: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, 'E#': 5, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11, 'B#': 0,
};
const TONS_COM_BEMOL = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);

function transporNota(nota: string, passos: number, bemois: boolean): string {
  const i = INDICE[nota];
  if (i === undefined) return nota;
  return (bemois ? BEMOIS : SUSTENIDOS)[(i + passos + 120) % 12];
}

/** A letra do tom de um hino depois de transpor `passos` semitons. */
export function tomTransposto(tomOriginal: string, passos: number): string {
  const m = (tomOriginal || 'C').match(/^([A-G][#b]?)(m?)/);
  if (!m) return tomOriginal;
  if (!passos) return tomOriginal;
  const comSustenido = transporNota(m[1], passos, false) + m[2];
  const comBemol = transporNota(m[1], passos, true) + m[2];
  const bemois = TONS_COM_BEMOL.has(comBemol) && !TONS_COM_BEMOL.has(comSustenido);
  return bemois ? comBemol : comSustenido;
}

/** "+2", "-1" ou "" para o deslocamento em semitons. */
export function rotuloSemitom(v: number): string {
  return v ? (v > 0 ? '+' : '') + v : '';
}
