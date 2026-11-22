/**
 * TABELAS DO MOTOR DE ACORDES (copiadas 1:1 do app antigo)
 * Notas, classes de altura (pitch class), tipos de acorde (intervalos)
 * e os apelidos (ALIAS) que o usuário pode digitar. Não alterar valores.
 */

/** Notas com sustenido. */
export const NOTAS_S = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
/** Notas com bemol. */
export const NOTAS_B = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

/** Classe de altura (0–11) de cada nota, aceitando sustenidos e bemois. */
export const PC: Record<string, number> = {
  C: 0, 'B#': 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, 'E#': 5, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11,
};

/** Afinação padrão do violão (MIDI de cada corda): E A D G B E. */
export const AFIN = [40, 45, 50, 55, 59, 64];

/** Tipo de acorde: [sufixo mostrado, descrição, intervalos em semitons]. */
export const TIPOS: [string, string, number[]][] = [
  ['', 'Maior', [0, 4, 7]], ['m', 'Menor', [0, 3, 7]], ['7', 'Sétima', [0, 4, 7, 10]], ['7M', 'Sétima maior', [0, 4, 7, 11]],
  ['m7', 'Menor com sétima', [0, 3, 7, 10]], ['m7(b5)', 'Meio-diminuto', [0, 3, 6, 10]], ['º', 'Diminuto', [0, 3, 6]], ['º7', 'Diminuto com sétima', [0, 3, 6, 9]],
  ['+', 'Aumentado', [0, 4, 8]], ['sus2', 'Suspenso 2', [0, 2, 7]], ['sus4', 'Suspenso 4', [0, 5, 7]], ['7sus4', 'Sétima suspenso 4', [0, 5, 7, 10]],
  ['6', 'Sexta', [0, 4, 7, 9]], ['m6', 'Menor com sexta', [0, 3, 7, 9]], ['add9', 'Com nona', [0, 4, 7, 14]], ['m(add9)', 'Menor com nona', [0, 3, 7, 14]],
  ['9', 'Nona', [0, 4, 7, 10, 14]], ['m9', 'Menor com nona', [0, 3, 7, 10, 14]], ['7M(9)', 'Sétima maior com nona', [0, 4, 7, 11, 14]], ['6/9', 'Sexta e nona', [0, 4, 7, 9, 14]],
  ['7(b9)', 'Sétima e nona menor', [0, 4, 7, 10, 13]], ['7(#9)', 'Sétima e nona aumentada', [0, 4, 7, 10, 15]], ['7(#5)', 'Sétima e quinta aumentada', [0, 4, 8, 10]],
  ['7(b5)', 'Sétima e quinta diminuta', [0, 4, 6, 10]], ['m(7M)', 'Menor com sétima maior', [0, 3, 7, 11]], ['11', 'Décima primeira', [0, 7, 10, 14, 17]],
  ['m11', 'Menor com décima primeira', [0, 3, 7, 10, 14, 17]], ['13', 'Décima terceira', [0, 4, 7, 10, 14, 21]], ['5', 'Quinta (power chord)', [0, 7]],
];

/** Apelidos: o que o usuário digita → o sufixo canônico da tabela TIPOS. */
export const ALIAS: Record<string, string> = {
  '': '', maj: '', m: 'm', min: 'm', '-': 'm', '7': '7', '7m': '7M', maj7: '7M', m7m: 'm(7M)', m7M: 'm(7M)', 'm(7M)': 'm(7M)', 'm(7m)': 'm(7M)', mmaj7: 'm(7M)', 'm7+': 'm(7M)', '7+': '7M', 'Δ': '7M',
  m7: 'm7', min7: 'm7', '-7': 'm7', m7b5: 'm7(b5)', 'ø': 'm7(b5)', 'm7(b5)': 'm7(b5)', dim: 'º', '°': 'º', 'º': 'º', o: 'º', dim7: 'º7', '°7': 'º7', 'º7': 'º7', o7: 'º7',
  aug: '+', '+': '+', '+5': '+', '#5': '+', sus2: 'sus2', '2': 'sus2', sus4: 'sus4', sus: 'sus4', '4': 'sus4', '7sus4': '7sus4', '7sus': '7sus4', '74': '7sus4', '7(4)': '7sus4',
  '6': '6', m6: 'm6', add9: 'add9', '(9)': 'add9', add2: 'add9', madd9: 'm(add9)', 'm(9)': 'm(add9)', madd2: 'm(add9)', '9': '9', '7(9)': '9', m9: 'm9', 'm7(9)': 'm9',
  maj9: '7M(9)', '7/9': '9', 'm7/9': 'm9', '7/4': '7sus4', '7/4/9': '9', '4/7': '7sus4', '7m/9': '7M(9)', '7M/9': '7M(9)', '7/13': '13', '7(13)': '13', '7/11': '11', 'm7/11': 'm11', '7/b9': '7(b9)', '7/#9': '7(#9)', '7/5+': '7(#5)', '7/5-': '7(b5)', 'm7/5-': 'm7(b5)', 'm5-/7': 'm7(b5)', 'm/7M': 'm(7M)', '5+': '+', 'º/7': 'º7', 'dim/7': 'º7', '7m(9)': '7M(9)', '7m9': '7M(9)', '69': '6/9', '6/9': '6/9', '6(9)': '6/9', '7b9': '7(b9)', '7(b9)': '7(b9)', '7#9': '7(#9)', '7(#9)': '7(#9)',
  '7#5': '7(#5)', '7(#5)': '7(#5)', '7+5': '7(#5)', '7b5': '7(b5)', '7(b5)': '7(b5)', '7-5': '7(b5)', '11': '11', m11: 'm11', '13': '13', '5': '5',
};
