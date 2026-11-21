/**
 * MOTOR DE ACORDES E TRANSPOSIÇÃO
 * ----------------------------------------------------------------
 * Funções puras que sobem ou descem um acorde em meios-tons (passos) e
 * decidem quando mostrar com sustenido (#) ou bemol (b).
 *
 * "passos" é o número de meios-tons: +1 sobe meio tom, −1 desce meio tom,
 * +2 sobe um tom, e assim por diante. 12 passos = uma oitava (volta ao mesmo).
 */

/** As 12 notas com sustenido. */
export const NOTAS_SUSTENIDO = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** As 12 notas com bemol. */
export const NOTAS_BEMOL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

/** Posição (0–11) de cada nota, aceitando sustenidos e bemois equivalentes. */
export const INDICE_DA_NOTA: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, 'E#': 5, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11, 'B#': 0,
};

/** Tons que, por convenção, são escritos com bemol. */
export const TONS_COM_BEMOL = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);

/** Sobe/desce uma nota isolada (ex.: "C" +2 → "D"). */
export function transporNota(nota: string, passos: number, bemois: boolean): string {
  const posicao = INDICE_DA_NOTA[nota];
  if (posicao === undefined) return nota;
  const tabela = bemois ? NOTAS_BEMOL : NOTAS_SUSTENIDO;
  return tabela[(posicao + passos + 120) % 12];
}

/**
 * Sobe/desce um acorde inteiro, preservando o que vem depois da nota
 * (ex.: "D7", "Am", "C/E") e tratando parênteses e baixo separado.
 */
export function transporAcorde(acorde: string, passos: number, bemois: boolean): string {
  if (!acorde) return acorde;
  // Acorde entre parênteses: transpõe o conteúdo e mantém os parênteses.
  const comParenteses = acorde.match(/^\((.*)\)$/);
  if (comParenteses) return `(${transporAcorde(comParenteses[1], passos, bemois)})`;
  // "C/E" → transpõe cada lado da barra (acorde / baixo).
  return acorde
    .split('/')
    .map((parte) => {
      const separado = parte.match(/^([A-G][#b]?)(.*)$/);
      if (!separado) return parte;
      return transporNota(separado[1], passos, bemois) + separado[2];
    })
    .join('/');
}

export interface InfoDoTom {
  /** Como o tom aparece agora (ex.: "A", "Bbm"). */
  tom: string;
  /** Mostrar os acordes com bemol? */
  bemois: boolean;
}

/**
 * Descobre o tom atual do hino e se deve usar bemol, dado o deslocamento.
 * Sem deslocamento (passos = 0), decide o bemol pelo próprio tom original.
 */
export function infoDoTom(hino: { tom?: string }, passos: number): InfoDoTom {
  const original = (hino.tom || 'C').match(/^([A-G][#b]?)(m?)/);
  if (!original) return { tom: hino.tom || 'C', bemois: false };

  const [, nota, menor] = original;
  if (!passos) {
    const tomCompleto = nota + menor;
    return { tom: hino.tom || 'C', bemois: TONS_COM_BEMOL.has(tomCompleto) || /b/.test(nota) };
  }
  const comSustenido = transporNota(nota, passos, false) + menor;
  const comBemol = transporNota(nota, passos, true) + menor;
  const bemois = TONS_COM_BEMOL.has(comBemol) && !TONS_COM_BEMOL.has(comSustenido);
  return { tom: bemois ? comBemol : comSustenido, bemois };
}

/** Normaliza o deslocamento para o intervalo −5..+6 (o mais curto). */
export function passoCurto(passos: number): number {
  let p = (((passos % 12) + 12) % 12);
  if (p > 6) p -= 12;
  return p;
}
